"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import {
  Bone,
  BoxGeometry,
  Color,
  Float32BufferAttribute,
  type Group,
  MathUtils,
  MeshStandardMaterial,
  Skeleton,
  SkinnedMesh,
  type Texture,
  Uint16BufferAttribute,
  Vector3,
} from "three";
import { homePageDesignSystem } from "@/lib/home-page-design-system";

/**
 * One physical sheet of the book: a skinned box with a chain of bones along
 * its width, so it bends like paper while it turns (lift at the gutter, a
 * lagging free edge, a slight corner fold) instead of rotating as a rigid card.
 */

export const PAGE_WIDTH = 1.28;
export const PAGE_HEIGHT = 1.71;
const PAGE_DEPTH = 0.003;
const COVER_DEPTH = 0.014;
const SEGMENTS = 30;
const SEGMENT_WIDTH = PAGE_WIDTH / SEGMENTS;
const SHEET_GAP = 0.0042;
const COVER_EXTRA_GAP = 0.007;

const TURN_DURATION_MS = 520;
const ROOT_DAMPING = 5.5;
const CURL_DAMPING = 9;
const FOLD_DAMPING = 12;
const GUTTER_LIFT = 0.055;
const TURN_BEND = 0.034;
const HOVER_PEEL = 0.05;
const FOLD_ANGLE = MathUtils.degToRad(2.4);
const HOVER_EMISSIVE = 0.08;

const { colors } = homePageDesignSystem;

function createSheetGeometry(depth: number): BoxGeometry {
  const geometry = new BoxGeometry(PAGE_WIDTH, PAGE_HEIGHT, depth, SEGMENTS, 2);
  geometry.translate(PAGE_WIDTH / 2, 0, 0);

  const position = geometry.attributes.position;
  const vertex = new Vector3();
  const indices: number[] = [];
  const weights: number[] = [];

  for (let i = 0; i < position.count; i += 1) {
    vertex.fromBufferAttribute(position, i);
    const segment = Math.min(SEGMENTS - 1, Math.max(0, Math.floor(vertex.x / SEGMENT_WIDTH)));
    const weight = MathUtils.clamp((vertex.x - segment * SEGMENT_WIDTH) / SEGMENT_WIDTH, 0, 1);
    indices.push(segment, segment + 1, 0, 0);
    weights.push(1 - weight, weight, 0, 0);
  }

  geometry.setAttribute("skinIndex", new Uint16BufferAttribute(indices, 4));
  geometry.setAttribute("skinWeight", new Float32BufferAttribute(weights, 4));
  return geometry;
}

function createBones(): Bone[] {
  const bones: Bone[] = [];
  for (let i = 0; i <= SEGMENTS; i += 1) {
    const bone = new Bone();
    if (i > 0) {
      bone.position.x = SEGMENT_WIDTH;
      bones[i - 1].add(bone);
    }
    bones.push(bone);
  }
  return bones;
}

/** Damps an angle toward a target, frame-rate independent. */
function dampAngle(current: number, target: number, lambda: number, delta: number): number {
  return MathUtils.damp(current, target, lambda, delta);
}

export interface BookSheetProps {
  index: number;
  sheetCount: number;
  /** Number of sheets currently turned to the left. */
  page: number;
  front: Texture;
  back: Texture;
  hovered: boolean;
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
}

interface CurlInput {
  boneIndex: number;
  boneCount: number;
  side: number;
  turning: number;
  peel: number;
}

/** Bend (around Y) for one bone: gutter lift that flattens out, plus a lagging free edge while turning. */
function boneCurl({ boneIndex, boneCount, side, turning, peel }: CurlInput): number {
  const lift = boneIndex <= 3 ? -GUTTER_LIFT : boneIndex <= 6 ? GUTTER_LIFT : 0;
  const bend = Math.sin((boneIndex * Math.PI) / boneCount) * turning * TURN_BEND;
  const peelBend = boneIndex > boneCount - 9 ? -HOVER_PEEL * peel : 0;
  // `side` mirrors the curve: +1 on the right-hand stack, -1 once turned to the left.
  return side * (lift + peelBend) + side * bend;
}

export function BookSheet({ index, sheetCount, page, front, back, hovered, onHover, onSelect }: BookSheetProps): React.JSX.Element {
  const turnGroup = useRef<Group>(null);
  const turnedAt = useRef(0);
  const lastOpened = useRef(page > index);
  const hoverLevel = useRef(0);

  const isCover = index === 0 || index === sheetCount - 1;

  const rig = useMemo(() => {
    const geometry = createSheetGeometry(isCover ? COVER_DEPTH : PAGE_DEPTH);
    const edgeColor = new Color(isCover ? colors.text.primary : colors.canvasWarm);
    const edge = new MeshStandardMaterial({ color: edgeColor, roughness: 0.95 });
    const face = (map: Texture): MeshStandardMaterial =>
      new MeshStandardMaterial({
        map,
        roughness: isCover ? 0.62 : 0.92,
        metalness: 0,
        emissive: new Color(colors.brand.blue),
        emissiveIntensity: 0,
      });
    const mats = [edge, edge, edge, edge, face(front), face(back)];
    const boneList = createBones();
    const skinned = new SkinnedMesh(geometry, mats);
    skinned.castShadow = true;
    skinned.receiveShadow = true;
    skinned.frustumCulled = false;
    skinned.add(boneList[0]);
    skinned.bind(new Skeleton(boneList));
    if (isCover) skinned.scale.set(1.015, 1.03, 1);
    return { mesh: skinned, bones: boneList, materials: mats };
  }, [isCover, front, back]);

  // useFrame mutates the rig every frame, so it reads it through a ref.
  const rigRef = useRef<typeof rig | null>(null);
  useEffect(() => {
    rigRef.current = rig;
    return () => {
      rigRef.current = null;
      rig.mesh.geometry.dispose();
      new Set(rig.materials).forEach((material) => material.dispose());
    };
  }, [rig]);

  const opened = page > index;
  const bookClosed = page === 0 || page === sheetCount;
  const stackDepth = (sheetCount - 1 - index) * SHEET_GAP + (index === 0 ? COVER_EXTRA_GAP : 0) - (index === sheetCount - 1 ? COVER_EXTRA_GAP : 0);

  useFrame((_, rawDelta) => {
    const group = turnGroup.current;
    const current = rigRef.current;
    if (!group || !current) return;
    const { bones, materials } = current;
    const delta = Math.min(rawDelta, 0.05);

    if (lastOpened.current !== opened) {
      turnedAt.current = performance.now();
      lastOpened.current = opened;
    }
    const progress = Math.min(1, (performance.now() - turnedAt.current) / TURN_DURATION_MS);
    const turning = Math.sin(progress * Math.PI);

    group.rotation.y = dampAngle(group.rotation.y, opened ? -Math.PI : 0, ROOT_DAMPING, delta);

    hoverLevel.current = MathUtils.damp(hoverLevel.current, hovered ? 1 : 0, 10, delta);
    const side = opened ? -1 : 1;
    for (let i = 1; i < bones.length; i += 1) {
      const curl = bookClosed ? 0 : boneCurl({ boneIndex: i, boneCount: bones.length, side, turning, peel: hoverLevel.current });
      bones[i].rotation.y = dampAngle(bones[i].rotation.y, curl, CURL_DAMPING, delta);
      const fold = i > 8 ? Math.sin((i * Math.PI) / bones.length - 0.5) * turning * FOLD_ANGLE * side : 0;
      bones[i].rotation.x = dampAngle(bones[i].rotation.x, fold, FOLD_DAMPING, delta);
    }

    const glow = hoverLevel.current * HOVER_EMISSIVE;
    materials[4].emissiveIntensity = opened ? 0 : glow;
    materials[5].emissiveIntensity = opened ? glow : 0;
  });

  const handleOver = (event: ThreeEvent<PointerEvent>): void => {
    event.stopPropagation();
    onHover(index);
  };
  const handleOut = (event: ThreeEvent<PointerEvent>): void => {
    event.stopPropagation();
    onHover(null);
  };
  const handleClick = (event: ThreeEvent<MouseEvent>): void => {
    event.stopPropagation();
    onSelect(index);
  };

  return (
    <group ref={turnGroup}>
      <primitive
        object={rig.mesh}
        position-z={stackDepth}
        onPointerOver={handleOver}
        onPointerOut={handleOut}
        onClick={handleClick}
      />
    </group>
  );
}

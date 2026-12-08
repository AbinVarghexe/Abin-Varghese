"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float } from "@react-three/drei";
import { CanvasTexture, type Group, MathUtils, SRGBColorSpace, type Texture } from "three";
import { homePageDesignSystem } from "@/lib/home-page-design-system";
import { playUiSound } from "@/lib/ui-sound";
import { cn } from "@/lib/utils";
import type { BookFace } from "./book-pages";
import { BookSheet, PAGE_HEIGHT, PAGE_WIDTH } from "./BookSheet";
import { loadImage, renderFaceCanvas } from "./page-canvas";

/**
 * Desktop-only WebGL book: bending pages, a floating tilt that follows the
 * pointer, contact shadow, hover peel, and click / drag / arrow-key turning.
 * Mounted only on desktop without reduced motion (design.md §11).
 */

const FOV = 32;
const MIN_CAMERA_Z = 3.3;
const BOOK_HALF_SPAN = PAGE_WIDTH + 0.14;
const STEP_DELAY_MS = 170;
const DRAG_THRESHOLD_PX = 48;
const TILT_X = -0.32;
const POINTER_TILT = 0.12;

export interface Book3DProps {
  faces: readonly BookFace[];
  className?: string;
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function useFaceTextures(faces: readonly BookFace[]): Texture[] | null {
  const [textures, setTextures] = useState<Texture[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    let created: Texture[] = [];

    const build = async (): Promise<void> => {
      const urls = [...new Set(faces.flatMap((f) => (f.kind === "page" && f.content.image ? [f.content.image] : [])))];
      const [loaded] = await Promise.all([Promise.all(urls.map(loadImage)), document.fonts.ready]);
      if (cancelled) return;
      const images = new Map(urls.flatMap((url, i) => (loaded[i] ? [[url, loaded[i]] as const] : [])));
      created = faces.map((face, i) => {
        const texture = new CanvasTexture(renderFaceCanvas(face, i, images));
        texture.colorSpace = SRGBColorSpace;
        texture.anisotropy = 8;
        return texture;
      });
      setTextures(created);
    };

    void build();
    return () => {
      cancelled = true;
      created.forEach((t) => t.dispose());
    };
  }, [faces]);

  return textures;
}

/** Keeps the whole open book in frame whatever the canvas aspect. */
function CameraFit(): null {
  useFrame(({ camera, size }) => {
    const aspect = size.width / Math.max(1, size.height);
    const halfTan = Math.tan(MathUtils.degToRad(FOV / 2));
    const z = Math.max(MIN_CAMERA_Z, BOOK_HALF_SPAN / (halfTan * aspect), (PAGE_HEIGHT * 0.58) / halfTan);
    if (Math.abs(camera.position.z - z) > 1e-3) camera.position.z = z;
  });
  return null;
}

interface BookModelProps {
  textures: Texture[];
  page: number;
  onSelect: (sheet: number) => void;
}

function BookModel({ textures, page, onSelect }: BookModelProps): React.JSX.Element {
  const root = useRef<Group>(null);
  const [hoveredSheet, setHoveredSheet] = useState<number | null>(null);
  const sheetCount = textures.length / 2;

  useEffect(() => {
    document.body.style.cursor = hoveredSheet === null ? "" : "pointer";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hoveredSheet]);

  useFrame((state, delta) => {
    const group = root.current;
    if (!group) return;
    // Closed book sits centred; open book centres on the spine.
    const targetX = page === 0 ? -PAGE_WIDTH / 2 : page === sheetCount ? PAGE_WIDTH / 2 : 0;
    group.position.x = MathUtils.damp(group.position.x, targetX, 4, delta);
    group.rotation.y = MathUtils.damp(group.rotation.y, state.pointer.x * POINTER_TILT, 3, delta);
    group.rotation.x = MathUtils.damp(group.rotation.x, TILT_X - state.pointer.y * POINTER_TILT * 0.6, 3, delta);
  });

  return (
    <group ref={root} rotation-x={TILT_X}>
      {Array.from({ length: sheetCount }, (_, i) => (
        <BookSheet
          key={i}
          index={i}
          sheetCount={sheetCount}
          page={page}
          front={textures[i * 2]}
          back={textures[i * 2 + 1]}
          hovered={hoveredSheet === i && (i === page || i === page - 1)}
          onHover={setHoveredSheet}
          onSelect={onSelect}
        />
      ))}
      {/* Ribbon bookmark hanging from the spine. */}
      <mesh position={[0.06, -PAGE_HEIGHT / 2 - 0.12, 0.004]} rotation-z={0.06}>
        <planeGeometry args={[0.05, 0.36]} />
        <meshStandardMaterial color={homePageDesignSystem.colors.brand.blue} roughness={0.5} />
      </mesh>
    </group>
  );
}

/** Walks the visible page toward the target one sheet at a time, so jumps riffle through. */
function useRiffledPage(target: number): number {
  const [page, setPage] = useState(target);
  const lastStepAt = useRef(0);
  useEffect(() => {
    if (page === target) return;
    const wait = Math.max(0, STEP_DELAY_MS - (performance.now() - lastStepAt.current));
    const timer = window.setTimeout(() => {
      lastStepAt.current = performance.now();
      setPage((p) => p + Math.sign(target - p));
      playUiSound("page");
    }, wait);
    return () => window.clearTimeout(timer);
  }, [page, target]);
  return page;
}

export default function Book3D({ faces, className }: Book3DProps): React.JSX.Element | null {
  const textures = useFaceTextures(faces);
  const [supported] = useState(hasWebGL);
  const sheetCount = faces.length / 2;
  const [target, setTarget] = useState(0);
  const page = useRiffledPage(target);
  const dragStart = useRef<number | null>(null);
  const dragged = useRef(false);

  const goTo = useCallback((next: number) => setTarget(MathUtils.clamp(next, 0, sheetCount)), [sheetCount]);

  const chapters = useMemo(() => {
    const contents = faces.find((f) => f.kind === "contents");
    if (!contents || contents.kind !== "contents") return [];
    // Content page n is face n + 1; a face is visible once ceil(face / 2) sheets are turned.
    return contents.chapters.map((c) => ({ title: c.title, page: Math.ceil((c.page + 1) / 2) }));
  }, [faces]);

  const onSelect = useCallback(
    (sheet: number) => {
      if (dragged.current) return;
      goTo(sheet < page ? sheet : sheet + 1);
    },
    [goTo, page],
  );

  const onKeyDown = (event: React.KeyboardEvent): void => {
    if (event.key === "ArrowRight") goTo(target + 1);
    else if (event.key === "ArrowLeft") goTo(target - 1);
    else if (event.key === "Home") goTo(0);
    else if (event.key === "End") goTo(sheetCount);
    else return;
    event.preventDefault();
  };

  const onPointerDown = (event: React.PointerEvent): void => {
    dragStart.current = event.clientX;
    dragged.current = false;
  };
  const onPointerUp = (event: React.PointerEvent): void => {
    if (dragStart.current === null) return;
    const dx = event.clientX - dragStart.current;
    dragStart.current = null;
    if (Math.abs(dx) < DRAG_THRESHOLD_PX) return;
    dragged.current = true;
    goTo(target + (dx < 0 ? 1 : -1));
  };

  if (!supported) return null;

  const spreadLabel = page === 0 ? "Cover" : page === sheetCount ? "Back cover" : `Spread ${String(page).padStart(2, "0")} / ${String(sheetCount - 1).padStart(2, "0")}`;

  return (
    <div className={cn("flex w-full flex-col items-center gap-6", className)}>
      <div
        role="region"
        aria-roledescription="3D book"
        aria-label="About Abin, as a book. Use left and right arrow keys to turn pages."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        className="relative h-[min(72vh,720px)] w-full max-w-[1200px] cursor-grab touch-pan-y rounded-[28px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7] active:cursor-grabbing"
      >
        {textures ? (
          <Canvas shadows flat dpr={[1, 2]} camera={{ fov: FOV, position: [0, 0, MIN_CAMERA_Z] }} gl={{ antialias: true, alpha: true }}>
            <CameraFit />
            <ambientLight intensity={2.2} />
            <directionalLight
              position={[1.8, 3.2, 4]}
              intensity={2.6}
              castShadow
              shadow-mapSize={[2048, 2048]}
              shadow-bias={-0.0004}
              shadow-normalBias={0.02}
            />
            <directionalLight position={[-3, 1, 2]} intensity={0.45} />
            <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.35} floatingRange={[-0.03, 0.03]}>
              <BookModel textures={textures} page={page} onSelect={onSelect} />
            </Float>
            <ContactShadows position={[0, -1.12, 0]} opacity={0.32} scale={7} blur={2.6} far={2.2} resolution={512} />
          </Canvas>
        ) : (
          <div className="flex h-full items-center justify-center">
            <span className="animate-pulse font-mono text-[11px] uppercase tracking-[0.16em] text-black/55">Binding the book…</span>
          </div>
        )}
      </div>

      <nav aria-label="Book pages" className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => goTo(target - 1)}
            disabled={target === 0}
            className="min-h-11 rounded-full border border-black/10 bg-white px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-black transition-transform duration-200 hover:scale-[1.03] disabled:opacity-30 disabled:hover:scale-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7]"
          >
            ← Prev
          </button>
          <span aria-live="polite" className="min-w-[10rem] text-center font-mono text-[11px] uppercase tracking-[0.16em] text-black/55">
            {spreadLabel}
          </span>
          <button
            type="button"
            onClick={() => goTo(target + 1)}
            disabled={target === sheetCount}
            className="min-h-11 rounded-full border border-black/10 bg-white px-6 font-mono text-[11px] uppercase tracking-[0.16em] text-black transition-transform duration-200 hover:scale-[1.03] disabled:opacity-30 disabled:hover:scale-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7]"
          >
            {target === 0 ? "Open →" : "Next →"}
          </button>
        </div>
        {chapters.length > 0 && (
          <ul className="flex flex-wrap justify-center gap-2">
            {chapters.map((chapter) => (
              <li key={chapter.title}>
                <button
                  type="button"
                  onClick={() => goTo(chapter.page)}
                  aria-current={page === chapter.page ? "page" : undefined}
                  className={cn(
                    "min-h-11 rounded-full border px-4 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0020d7]",
                    page === chapter.page ? "border-[#0020d7] text-[#0020d7]" : "border-black/10 text-black/55 hover:text-black",
                  )}
                >
                  {chapter.title}
                </button>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </div>
  );
}

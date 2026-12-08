'use client';

import React, { Suspense, useRef, useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Float, OrbitControls, useGLTF } from '@react-three/drei';
import { useIsTabVisible, shouldReduceHeavyEffects } from '@/lib/performance';

/**
 * ShowcaseGlbPreview — code-split out of ServicePageLayout so three.js +
 * drei are NOT fetched on services pages that don't need GLB previews, and
 * so one instance can lazy-render only when it scrolls into view.
 */

function ShowcaseGlbScene({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return (
    <>
      <ambientLight intensity={1.2} />
      <directionalLight position={[8, 10, 6]} intensity={1.85} />
      {!shouldReduceHeavyEffects() ? (
        <Environment preset="city" />
      ) : (
        <directionalLight position={[-8, 6, 6]} intensity={1.1} />
      )}
      <Float speed={1.6} rotationIntensity={0.35} floatIntensity={0.42}>
        <primitive object={scene} scale={1} position={[0, 0, 0]} rotation={[0.15, 0.45, 0]} />
      </Float>
      <OrbitControls enableZoom autoRotate autoRotateSpeed={0.75} />
    </>
  );
}

export default function ShowcaseGlbPreview({ url }: { url: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Render the WebGL canvas only once the row approaches the viewport —
  // previously every GLB row spun its own off-screen canvas.
  const [isNearViewport, setIsNearViewport] = useState(false);
  const isTabVisible = useIsTabVisible();
  const lowEnd = shouldReduceHeavyEffects();

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setIsNearViewport(true);
          // Canvas stays mounted (avoids re-fetching the GLB); its frameloop
          // is switched off instead when the row leaves the viewport again.
          observer.disconnect();
        }
      },
      { rootMargin: '50% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const activeFrameloop = isNearViewport && isTabVisible;

  return (
    <div ref={containerRef} className="absolute inset-0 min-h-[240px] w-full bg-zinc-950">
      {isNearViewport && (
        <Canvas
          frameloop={activeFrameloop ? 'always' : 'never'}
          dpr={lowEnd ? [1, 1.25] : [1, 2]}
          camera={{ position: [0, 0, 4], fov: 42 }}
          className="h-full w-full touch-none"
          gl={{ powerPreference: lowEnd ? 'low-power' : 'high-performance' }}
        >
          <Suspense fallback={null}>
            <ShowcaseGlbScene url={url} />
          </Suspense>
        </Canvas>
      )}
    </div>
  );
}

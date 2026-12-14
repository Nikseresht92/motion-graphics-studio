import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Anc3DDirector } from './Anc3DDirector';

/**
 * Deterministic Remotion <-> Three.js WebGL Stage:
 * - Mounts WebGLRenderer once per composition size
 * - Renders synchronously on every Remotion frame inside useLayoutEffect
 * - Zero requestAnimationFrame, zero setTimeout, zero THREE.Clock
 * - Handles webglcontextlost / webglcontextrestored safely and disposes all GPU resources on unmount
 */
export const Anc3DCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const directorRef = useRef<Anc3DDirector | null>(null);
  const frameRef = useRef<number>(frame);
  frameRef.current = frame;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const director = new Anc3DDirector(container, width, height);
    directorRef.current = director;

    const canvas = director.renderer.domElement;
    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    const onContextRestored = () => {
      directorRef.current?.renderFrame(frameRef.current);
    };

    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);

    director.renderFrame(frameRef.current);

    return () => {
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      director.dispose();
      directorRef.current = null;
    };
  }, [width, height]);

  useLayoutEffect(() => {
    directorRef.current?.renderFrame(frame);
  }, [frame]);

  return (
    <AbsoluteFill
      ref={mountRef}
      style={{
        width,
        height,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    />
  );
};

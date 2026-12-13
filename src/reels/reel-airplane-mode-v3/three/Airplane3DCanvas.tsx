import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Airplane3DDirector } from './Airplane3DDirector';

/**
 * Deterministic Three.js WebGL Stage for Remotion.
 * Mounts the WebGLRenderer once in an empty container, renders synchronously
 * for every Remotion frame (0..2279), and disposes all GPU resources on unmount.
 */
export const Airplane3DCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const directorRef = useRef<Airplane3DDirector | null>(null);
  const frameRef = useRef<number>(frame);
  frameRef.current = frame;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const director = new Airplane3DDirector();
    director.init(container, width, height);
    directorRef.current = director;

    // Render initial frame immediately on mount
    director.renderFrame(frameRef.current);

    const canvas = container.querySelector('canvas');
    const onContextLost = (e: Event) => {
      e.preventDefault();
    };
    const onContextRestored = () => {
      directorRef.current?.renderFrame(frameRef.current);
    };
    canvas?.addEventListener('webglcontextlost', onContextLost);
    canvas?.addEventListener('webglcontextrestored', onContextRestored);

    return () => {
      canvas?.removeEventListener('webglcontextlost', onContextLost);
      canvas?.removeEventListener('webglcontextrestored', onContextRestored);
      director.dispose();
      directorRef.current = null;
    };
  }, [width, height]);

  // Synchronous per-frame Three.js render before browser paint / Remotion frame capture
  useLayoutEffect(() => {
    directorRef.current?.renderFrame(frame);
  }, [frame]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#080D17', overflow: 'hidden' }}>
      <div
        ref={mountRef}
        style={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          inset: 0,
        }}
      />
    </AbsoluteFill>
  );
};

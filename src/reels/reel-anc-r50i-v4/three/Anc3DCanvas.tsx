import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Anc3DDirector } from './Anc3DDirector';

/**
 * Deterministic Remotion <-> Three.js WebGL Stage:
 * - Uses a native <div> mount target inside <AbsoluteFill> for guaranteed DOM ref attachment
 * - Wraps WebGL initialization safely so restricted environments degrade gracefully
 * - Renders synchronously on every Remotion frame inside useLayoutEffect
 * - Handles webglcontextlost / webglcontextrestored and disposes all GPU resources on unmount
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

    let director: Anc3DDirector | null = null;
    try {
      director = new Anc3DDirector(container, width, height);
    } catch {
      return;
    }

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
      director?.dispose();
      directorRef.current = null;
    };
  }, [width, height]);

  useLayoutEffect(() => {
    directorRef.current?.renderFrame(frame);
  }, [frame]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#060A14', overflow: 'hidden', pointerEvents: 'none' }}>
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

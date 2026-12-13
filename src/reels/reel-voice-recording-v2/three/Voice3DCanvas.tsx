import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Voice3DDirector } from './Voice3DDirector';

/**
 * Deterministic Three.js WebGL Stage for ReelVoiceRecordingV2.
 * Mounts once, renders synchronously on every Remotion frame (0..1349), and disposes cleanly.
 */
export const Voice3DCanvas: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const directorRef = useRef<Voice3DDirector | null>(null);
  const frameRef = useRef<number>(frame);
  frameRef.current = frame;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const director = new Voice3DDirector();
    director.init(container, width, height);
    directorRef.current = director;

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

  useLayoutEffect(() => {
    directorRef.current?.renderFrame(frame);
  }, [frame]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#070B14', overflow: 'hidden' }}>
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

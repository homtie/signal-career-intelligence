import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS } from '../theme';
import { DesktopWindow } from '../components/DeviceFrames';
import { CalloutPill, SceneHeader } from '../components/SceneOverlays';

export const Scene03CLabAnalytics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const winEnter = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="02 · What I Built"
        headline="Interview Lab & Analytics"
        subline="Timed STAR rehearsals, 3-criterion rubrics, and live workspace telemetry."
        accentColor={COLORS.lavender}
      />

      <div
        style={{
          position: 'absolute',
          top: 410,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <DesktopWindow
          clipFile="assets/clips/06_interview_analytics.mp4"
          width={960}
          height={600}
          playbackRate={1.85}
          scale={zoom}
          opacity={interpolate(winEnter, [0, 1], [0, 1])}
          translateY={interpolate(winEnter, [0, 1], [50, 0])}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          top: 1120,
          left: 60,
          right: 60,
          display: 'flex',
          gap: 24,
        }}
      >
        <CalloutPill
          label="INTERVIEW LAB"
          value="Live Timer · STAR Guide"
          color={COLORS.lavenderLight}
          delay={22}
          style={{ flex: 1 }}
        />
        <CalloutPill
          label="ANALYTICS"
          value="Domain & Sprint Metrics"
          color={COLORS.sage}
          delay={55}
          style={{ flex: 1 }}
        />
      </div>
    </AbsoluteFill>
  );
};

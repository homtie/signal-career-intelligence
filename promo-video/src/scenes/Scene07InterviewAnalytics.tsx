import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS } from '../theme';
import { DesktopWindow } from '../components/DeviceFrames';
import { CalloutPill, SceneHeader } from '../components/SceneOverlays';

export const Scene07InterviewAnalytics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const winEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  const zoom = interpolate(frame, [20, 230], [1.0, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="05 · Interview Lab & Analytics"
        headline="Practice & compound readiness"
        subline="Timed STAR rehearsals, 3-criterion rubrics, and live workspace analytics."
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
          playbackRate={1.55}
          scale={zoom}
          opacity={interpolate(winEnter, [0, 1], [0, 1])}
          translateY={interpolate(winEnter, [0, 1], [60, 0])}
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
          label="SELF-REVIEW RUBRIC"
          value="Clarity · Depth · Tradeoffs"
          color={COLORS.lavenderLight}
          delay={30}
          style={{ flex: 1 }}
        />
        <CalloutPill
          label="LIVE TELEMETRY"
          value="Domain & Sprint Analytics"
          color={COLORS.sage}
          delay={65}
          style={{ flex: 1 }}
        />
      </div>
    </AbsoluteFill>
  );
};

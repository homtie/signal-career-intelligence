import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS } from '../theme';
import { DesktopWindow } from '../components/DeviceFrames';
import { CalloutPill, SceneHeader } from '../components/SceneOverlays';

export const Scene05Sprint: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const winEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  const zoom = interpolate(frame, [60, 260], [1.0, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="03 · Sprint Planner"
        headline="Turn gaps into execution"
        subline="Generate structured 7, 30, or 90-day sprints with phased engineering deliverables."
        accentColor={COLORS.sage}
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
          clipFile="assets/clips/04_sprint.mp4"
          width={960}
          height={600}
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
          label="SPRINT GENERATOR"
          value="7-Day · 30-Day · 90-Day"
          color={COLORS.sage}
          delay={35}
          style={{ flex: 1 }}
        />
        <CalloutPill
          label="DELIVERABLE TRACKING"
          value="Code · Experiments · Writeups"
          color={COLORS.inkPrimary}
          delay={70}
          style={{ flex: 1 }}
        />
      </div>
    </AbsoluteFill>
  );
};

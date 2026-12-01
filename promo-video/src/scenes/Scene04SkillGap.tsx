import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS } from '../theme';
import { DesktopWindow } from '../components/DeviceFrames';
import { CalloutPill, SceneHeader } from '../components/SceneOverlays';

export const Scene04SkillGap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const winEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  const zoom = interpolate(frame, [40, 220], [1.0, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const panY = interpolate(frame, [40, 220], [0, -10], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="02 · Skill Gap Matrix"
        headline="Spot critical gaps early"
        subline="Benchmark 0–5 proficiency across six engineering domains with linked proof counts."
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
          clipFile="assets/clips/03_skill_gap.mp4"
          width={960}
          height={600}
          scale={zoom}
          panY={panY}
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
          label="OVERALL FULFILLMENT"
          value="75% Matrix Fit"
          color={COLORS.rose}
          delay={40}
          style={{ flex: 1 }}
        />
        <CalloutPill
          label="PRIORITY FILTER"
          value="3 Critical · 2+ Gap"
          color={COLORS.ochre}
          delay={75}
          style={{ flex: 1 }}
        />
      </div>
    </AbsoluteFill>
  );
};

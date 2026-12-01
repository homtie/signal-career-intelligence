import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS } from '../theme';
import { DesktopWindow } from '../components/DeviceFrames';
import { CalloutPill, SceneHeader } from '../components/SceneOverlays';

export const Scene03RoleDecoder: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const winEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  // Gentle camera focus onto parsed output without clipping card titles
  const zoom = interpolate(frame, [120, 250], [1.0, 1.07], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const panX = interpolate(frame, [120, 250], [0, -24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="01 · Role Decoder"
        headline="Decode any job description"
        subline="Local rule-based parser extracts technical skills and scores matrix overlap instantly."
        accentColor={COLORS.rose}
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
          clipFile="assets/clips/02_role_decoder.mp4"
          width={960}
          height={600}
          scale={zoom}
          panX={panX}
          opacity={interpolate(winEnter, [0, 1], [0, 1])}
          translateY={interpolate(winEnter, [0, 1], [60, 0])}
        />
      </div>

      {/* Grounded telemetry callout cards */}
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
          label="LOCAL MATRIX OVERLAP"
          value="41% Match · 11 Skills Parsed"
          color={COLORS.roseLight}
          delay={90}
          style={{ flex: 1 }}
        />
        <CalloutPill
          label="GAP BREAKDOWN"
          value="7 Growing · 3 Untracked"
          color={COLORS.lavender}
          delay={125}
          style={{ flex: 1 }}
        />
      </div>
    </AbsoluteFill>
  );
};

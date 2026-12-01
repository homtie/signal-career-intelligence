import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS } from '../theme';
import { DesktopWindow } from '../components/DeviceFrames';
import { CalloutPill, SceneHeader } from '../components/SceneOverlays';

export const Scene06ProofVault: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const winEnter = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  const zoom = interpolate(frame, [45, 250], [1.0, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="04 · Proof Vault"
        headline="Back claims with proof"
        subline="Link projects, GitHub repositories, and write-ups directly to your Skill Matrix."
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
          clipFile="assets/clips/05_proof_vault.mp4"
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
          label="MATRIX COVERAGE"
          value="11 / 12 Skills Backed"
          color={COLORS.sage}
          delay={35}
          style={{ flex: 1 }}
        />
        <CalloutPill
          label="FEATURED ARTIFACTS"
          value="Research AI · MEMOIR · InterviewAI"
          color={COLORS.roseLight}
          delay={70}
          style={{ flex: 1 }}
        />
      </div>
    </AbsoluteFill>
  );
};

import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';
import { DesktopWindow } from '../components/DeviceFrames';
import { SceneHeader, SignalMark } from '../components/SceneOverlays';

export const Scene02WhoWhy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardSpring = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 20, stiffness: 95 },
  });

  const winSpring = spring({
    frame: Math.max(0, frame - 55),
    fps,
    config: { damping: 20, stiffness: 88 },
  });

  const zoom = interpolate(frame, [60, 360], [1.0, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="01 · Who I Am & Why SIGNAL"
        headline="Built for clarity"
        subline="Computer Science & Engineering student exploring AI and software development."
        accentColor={COLORS.rose}
      />

      {/* Authentic Personal Builder Intro Card */}
      <div
        style={{
          position: 'absolute',
          top: 405,
          left: 60,
          right: 60,
          opacity: interpolate(cardSpring, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(cardSpring, [0, 1], [28, 0])}px)`,
          backgroundColor: 'rgba(20, 16, 28, 0.94)',
          border: `1px solid ${COLORS.hairlineStrong}`,
          borderRadius: 22,
          padding: '26px 30px',
          display: 'flex',
          alignItems: 'center',
          gap: 24,
          boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 18,
            backgroundColor: COLORS.bgElevated,
            border: `1px solid ${COLORS.hairlineStrong}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <SignalMark size={40} color={COLORS.rose} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontFamily: FONTS.mono, fontSize: 16, letterSpacing: '0.12em', color: COLORS.rose }}>
            WHY I BUILT SIGNAL
          </div>
          <div style={{ fontFamily: FONTS.sans, fontSize: 25, fontWeight: 600, color: COLORS.inkPrimary, lineHeight: 1.3 }}>
            Decode job requirements, measure real skill gaps, and turn them into focused sprints.
          </div>
        </div>
      </div>

      {/* Live Workspace Recording */}
      <div
        style={{
          position: 'absolute',
          top: 590,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <DesktopWindow
          clipFile="assets/clips/01_workspace.mp4"
          width={960}
          height={600}
          scale={zoom}
          opacity={interpolate(winSpring, [0, 1], [0, 1])}
          translateY={interpolate(winSpring, [0, 1], [50, 0])}
        />
      </div>
    </AbsoluteFill>
  );
};

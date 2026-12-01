import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';
import { SignalMark } from '../components/SceneOverlays';

export const Scene10Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const logoSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 18, stiffness: 95 },
  });

  const textSpring = spring({
    frame: Math.max(0, frame - 18),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  const badgeSpring = spring({
    frame: Math.max(0, frame - 40),
    fps,
    config: { damping: 16, stiffness: 100 },
  });

  const fadeOut = interpolate(frame, [durationInFrames - 28, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const spin = interpolate(frame, [0, 75], [-60, 0], { extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        opacity: fadeOut,
      }}
    >
      {/* Ambient central rose halo */}
      <div
        style={{
          position: 'absolute',
          width: 760,
          height: 760,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(216, 140, 154, 0.16) 0%, rgba(123, 103, 168, 0.08) 45%, transparent 72%)',
        }}
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0 72px',
          gap: 28,
          zIndex: 10,
        }}
      >
        {/* Starburst Mark */}
        <div
          style={{
            width: 118,
            height: 118,
            borderRadius: 30,
            backgroundColor: COLORS.bgElevated,
            border: `1.5px solid ${COLORS.hairlineStrong}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 60px rgba(216, 140, 154, 0.32)',
            opacity: interpolate(logoSpring, [0, 1], [0, 1]),
            transform: `scale(${interpolate(logoSpring, [0, 1], [0.75, 1])}) rotate(${spin}deg)`,
          }}
        >
          <SignalMark size={64} color={COLORS.rose} />
        </div>

        {/* SIGNAL Wordmark */}
        <div
          style={{
            opacity: interpolate(textSpring, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(textSpring, [0, 1], [24, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.serif,
              fontSize: 132,
              lineHeight: 0.95,
              letterSpacing: '0.02em',
              color: COLORS.inkPrimary,
            }}
          >
            SIGNAL
          </div>
          <div
            style={{
              fontFamily: FONTS.serifItalic,
              fontStyle: 'italic',
              fontSize: 44,
              color: COLORS.roseLight,
              marginTop: 14,
            }}
          >
            Make your next move count.
          </div>
        </div>

        {/* Live URL + #DeployWithEmbarko Pill */}
        <div
          style={{
            opacity: interpolate(badgeSpring, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(badgeSpring, [0, 1], [20, 0])}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
            marginTop: 18,
          }}
        >
          <div
            style={{
              padding: '14px 28px',
              borderRadius: 16,
              backgroundColor: 'rgba(20, 16, 28, 0.92)',
              border: `1px solid ${COLORS.hairlineStrong}`,
              fontFamily: FONTS.mono,
              fontSize: 22,
              color: COLORS.inkSecondary,
            }}
          >
            signal-career-intelligence.embarko.app
          </div>

          <div
            style={{
              padding: '16px 34px',
              borderRadius: 999,
              background: 'linear-gradient(135deg, rgba(216,140,154,0.22), rgba(184,168,216,0.18))',
              border: `1.5px solid ${COLORS.rose}`,
              fontFamily: FONTS.mono,
              fontSize: 26,
              fontWeight: 600,
              letterSpacing: '0.06em',
              color: COLORS.inkPrimary,
              boxShadow: '0 0 40px rgba(216, 140, 154, 0.25)',
            }}
          >
            #DeployWithEmbarko
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

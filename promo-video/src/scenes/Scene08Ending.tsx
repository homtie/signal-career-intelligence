import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';
import { SignalMark } from '../components/SceneOverlays';

export const Scene08Ending: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const logoSpring = spring({
    frame: Math.max(0, frame - 4),
    fps,
    config: { damping: 18, stiffness: 95 },
  });

  const textSpring = spring({
    frame: Math.max(0, frame - 16),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  const badgeSpring = spring({
    frame: Math.max(0, frame - 34),
    fps,
    config: { damping: 16, stiffness: 100 },
  });

  const fadeOut = interpolate(frame, [durationInFrames - 24, durationInFrames], [1, 0], {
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
      <div
        style={{
          position: 'absolute',
          width: 800,
          height: 800,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(216, 140, 154, 0.18) 0%, rgba(123, 103, 168, 0.09) 45%, transparent 72%)',
        }}
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '0 64px',
          gap: 26,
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

        {/* SIGNAL + Career Intelligence */}
        <div
          style={{
            opacity: interpolate(textSpring, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(textSpring, [0, 1], [24, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.serif,
              fontSize: 136,
              lineHeight: 0.94,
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
              fontSize: 50,
              color: COLORS.roseLight,
              marginTop: 12,
            }}
          >
            Career Intelligence
          </div>
        </div>

        {/* LIVE ON EMBARKO + Full URL + #DeployWithEmbarko */}
        <div
          style={{
            opacity: interpolate(badgeSpring, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(badgeSpring, [0, 1], [20, 0])}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 18,
            marginTop: 16,
          }}
        >
          <div
            style={{
              padding: '8px 22px',
              borderRadius: 999,
              backgroundColor: 'rgba(124, 196, 160, 0.14)',
              border: `1px solid ${COLORS.sage}`,
              fontFamily: FONTS.mono,
              fontSize: 20,
              fontWeight: 600,
              letterSpacing: '0.16em',
              color: COLORS.sage,
            }}
          >
            LIVE ON EMBARKO
          </div>

          <div
            style={{
              padding: '15px 28px',
              borderRadius: 16,
              backgroundColor: 'rgba(20, 16, 28, 0.94)',
              border: `1px solid ${COLORS.hairlineStrong}`,
              fontFamily: FONTS.mono,
              fontSize: 22,
              color: COLORS.inkPrimary,
            }}
          >
            https://signal-career-intelligence.embarko.app
          </div>

          <div
            style={{
              padding: '18px 40px',
              borderRadius: 999,
              background: 'linear-gradient(135deg, rgba(216,140,154,0.28), rgba(184,168,216,0.22))',
              border: `2px solid ${COLORS.rose}`,
              fontFamily: FONTS.mono,
              fontSize: 32,
              fontWeight: 600,
              letterSpacing: '0.05em',
              color: COLORS.inkPrimary,
              boxShadow: '0 0 50px rgba(216, 140, 154, 0.32)',
            }}
          >
            #DeployWithEmbarko
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

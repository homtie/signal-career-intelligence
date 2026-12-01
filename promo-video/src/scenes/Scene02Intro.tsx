import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';
import { DesktopWindow } from '../components/DeviceFrames';
import { SignalMark } from '../components/SceneOverlays';

export const Scene02Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoSpring = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 100 },
  });

  const spin = interpolate(frame, [0, 60], [-45, 0], {
    extrapolateRight: 'clamp',
  });

  // Slide brand lockup gently up as live Workspace enters at frame 55
  const lockupY = interpolate(
    spring({ frame: Math.max(0, frame - 48), fps, config: { damping: 20, stiffness: 90 } }),
    [0, 1],
    [420, 115]
  );

  const windowSpring = spring({
    frame: Math.max(0, frame - 52),
    fps,
    config: { damping: 22, stiffness: 85 },
  });

  const windowY = interpolate(windowSpring, [0, 1], [320, 0]);
  const windowOpacity = interpolate(windowSpring, [0, 1], [0, 1]);
  const zoom = interpolate(frame, [60, 290], [1.0, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      {/* SIGNAL Wordmark Lockup */}
      <div
        style={{
          position: 'absolute',
          top: lockupY,
          left: 68,
          right: 68,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 18,
          opacity: interpolate(logoSpring, [0, 1], [0, 1]),
          zIndex: 25,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <div
            style={{
              width: 78,
              height: 78,
              borderRadius: 20,
              backgroundColor: COLORS.bgElevated,
              border: `1px solid ${COLORS.hairlineStrong}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 40px rgba(216, 140, 154, 0.25)',
              transform: `rotate(${spin}deg)`,
            }}
          >
            <SignalMark size={44} color={COLORS.rose} />
          </div>
          <span
            style={{
              fontFamily: FONTS.serif,
              fontSize: 96,
              letterSpacing: '0.02em',
              color: COLORS.inkPrimary,
            }}
          >
            SIGNAL
          </span>
        </div>

        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 20,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: COLORS.rose,
          }}
        >
          Career Intelligence Workspace
        </div>

        <div
          style={{
            fontFamily: FONTS.sans,
            fontSize: 29,
            color: COLORS.inkSecondary,
          }}
        >
          Make your next move count.
        </div>
      </div>

      {/* Live Workspace Browser Window */}
      <div
        style={{
          position: 'absolute',
          top: 470,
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
          panY={interpolate(frame, [60, 290], [0, -10])}
          opacity={windowOpacity}
          translateY={windowY}
        />
      </div>
    </AbsoluteFill>
  );
};

import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';
import { DesktopWindow } from '../components/DeviceFrames';
import { SceneHeader } from '../components/SceneOverlays';

export const Scene07LiveProduct: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const urlSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 20, stiffness: 95 },
  });

  const winSpring = spring({
    frame: Math.max(0, frame - 24),
    fps,
    config: { damping: 20, stiffness: 88 },
  });

  const pulse = 0.75 + 0.25 * Math.sin(frame / 9);
  const spotlightOpacity = interpolate(frame, [65, 100], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="06 · Live Product"
        headline="Live on Embarko"
        subline="Accessible right now on desktop and mobile—hosted on its own Embarko domain."
        accentColor={COLORS.sage}
      />

      {/* Unmistakable Live URL Banner */}
      <div
        style={{
          position: 'absolute',
          top: 405,
          left: 60,
          right: 60,
          opacity: interpolate(urlSpring, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(urlSpring, [0, 1], [20, 0])}px)`,
          backgroundColor: 'rgba(20, 16, 28, 0.95)',
          border: `1.5px solid ${COLORS.sage}`,
          borderRadius: 20,
          padding: '20px 28px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 20px 55px rgba(0,0,0,0.55), 0 0 40px rgba(124, 196, 160, 0.14)',
        }}
      >
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 23,
            fontWeight: 500,
            color: COLORS.inkPrimary,
          }}
        >
          https://signal-career-intelligence.embarko.app
        </span>
        <span
          style={{
            padding: '6px 14px',
            borderRadius: 999,
            backgroundColor: 'rgba(124, 196, 160, 0.16)',
            border: `1px solid ${COLORS.sage}`,
            fontFamily: FONTS.mono,
            fontSize: 15,
            color: COLORS.sage,
            flexShrink: 0,
          }}
        >
          ● LIVE
        </span>
      </div>

      {/* Live Deployed App Window with Spotlight on Embarko Badge */}
      <div
        style={{
          position: 'absolute',
          top: 545,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <DesktopWindow
          clipFile="assets/clips/08_deploy.mp4"
          width={960}
          height={600}
          playbackRate={0.95}
          opacity={interpolate(winSpring, [0, 1], [0, 1])}
          translateY={interpolate(winSpring, [0, 1], [50, 0])}
          spotlight={
            <div
              style={{
                position: 'absolute',
                left: 6,
                bottom: 6,
                width: 112,
                height: 46,
                borderRadius: 16,
                border: `2.5px solid ${COLORS.rose}`,
                boxShadow: `0 0 32px rgba(216, 140, 154, ${0.75 * pulse})`,
                opacity: spotlightOpacity,
                pointerEvents: 'none',
              }}
            />
          }
        />
      </div>
    </AbsoluteFill>
  );
};

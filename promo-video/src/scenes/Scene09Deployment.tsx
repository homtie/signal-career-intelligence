import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';
import { DesktopWindow } from '../components/DeviceFrames';
import { SceneHeader } from '../components/SceneOverlays';

const DEPLOY_URL = 'https://signal-career-intelligence.embarko.app';

export const Scene09Deployment: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardSpring = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 20, stiffness: 95 },
  });

  const typedChars = Math.floor(
    interpolate(frame, [20, 90], [0, DEPLOY_URL.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const shownUrl = DEPLOY_URL.slice(0, typedChars);

  const winSpring = spring({
    frame: Math.max(0, frame - 55),
    fps,
    config: { damping: 20, stiffness: 88 },
  });

  // Gentle pulse spotlight on the real bottom-left Embarko badge inside the live deployed app
  const pulse = 0.75 + 0.25 * Math.sin(frame / 10);
  const spotlightOpacity = interpolate(frame, [130, 165], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="07 · Deployed with Embarko"
        headline="Live in production"
        subline="Built, bundled, and shipped straight to a live Embarko URL."
        accentColor={COLORS.sage}
      />

      {/* Real embarko.json + URL bar */}
      <div
        style={{
          position: 'absolute',
          top: 400,
          left: 60,
          right: 60,
          opacity: interpolate(cardSpring, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(cardSpring, [0, 1], [24, 0])}px)`,
          backgroundColor: 'rgba(20, 16, 28, 0.94)',
          border: `1px solid ${COLORS.hairlineStrong}`,
          borderRadius: 20,
          padding: '22px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          boxShadow: '0 20px 50px rgba(0,0,0,0.55)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: FONTS.mono, fontSize: 17, color: COLORS.inkMuted }}>
            embarko.json · appId: cmx27x1up168inc5gdiqklq4z
          </span>
          <span
            style={{
              padding: '5px 14px',
              borderRadius: 999,
              backgroundColor: 'rgba(124, 196, 160, 0.14)',
              border: '1px solid rgba(124, 196, 160, 0.4)',
              fontFamily: FONTS.mono,
              fontSize: 15,
              color: COLORS.sage,
            }}
          >
            HTTP 200 · LIVE
          </span>
        </div>

        <div
          style={{
            padding: '14px 20px',
            borderRadius: 12,
            backgroundColor: '#0d0a12',
            border: `1px solid ${COLORS.hairline}`,
            fontFamily: FONTS.mono,
            fontSize: 22,
            color: COLORS.roseLight,
          }}
        >
          {shownUrl}
          <span style={{ opacity: frame % 20 < 10 ? 1 : 0, color: COLORS.rose }}>|</span>
        </div>
      </div>

      {/* Live Deployed App Window with spotlight on the authentic Embarko badge */}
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
          clipFile="assets/clips/08_deploy.mp4"
          width={960}
          height={600}
          playbackRate={0.9}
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
                border: `2px solid ${COLORS.rose}`,
                boxShadow: `0 0 28px rgba(216, 140, 154, ${0.65 * pulse})`,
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

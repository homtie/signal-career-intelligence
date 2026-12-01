import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';
import { DesktopWindow } from '../components/DeviceFrames';
import { SceneHeader } from '../components/SceneOverlays';

const PROMPT_EXCERPT =
  '"Put this online with Embarko and give me the link to share. No Dockerfile, no signup. Read https://embarko.ai/docs/quickstart.md and follow it. Deploy anonymously first — then give me the live URL."';

export const Scene04EmbarkoExp: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const winEnter = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  const cardEnter = spring({
    frame: Math.max(0, frame - 75),
    fps,
    config: { damping: 20, stiffness: 95 },
  });

  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="03 · My Experience With Embarko"
        headline="One prompt, zero setup"
        subline="Copied the official prompt straight from embarko.ai—no servers or pipelines to wire."
        accentColor={COLORS.rose}
      />

      {/* Real Browser Capture of embarko.ai */}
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
          clipFile="assets/clips/09_embarko_prompt.mp4"
          url="embarko.ai"
          width={960}
          height={600}
          playbackRate={0.9}
          scale={zoom}
          opacity={interpolate(winEnter, [0, 1], [0, 1])}
          translateY={interpolate(winEnter, [0, 1], [50, 0])}
        />
      </div>

      {/* Verbatim Embarko Prompt Card */}
      <div
        style={{
          position: 'absolute',
          top: 1110,
          left: 60,
          right: 60,
          opacity: interpolate(cardEnter, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(cardEnter, [0, 1], [24, 0])}px)`,
          backgroundColor: 'rgba(20, 16, 28, 0.94)',
          border: `1px solid ${COLORS.hairlineStrong}`,
          borderRadius: 22,
          padding: '24px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          boxShadow: '0 24px 60px rgba(0,0,0,0.55)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 16,
              letterSpacing: '0.1em',
              color: COLORS.rose,
            }}
          >
            OFFICIAL EMBARKO DEPLOYMENT PROMPT
          </span>
          <span style={{ fontFamily: FONTS.mono, fontSize: 15, color: COLORS.sage }}>
            NO DOCKERFILE · NO YAML
          </span>
        </div>

        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 19,
            lineHeight: 1.48,
            color: COLORS.inkPrimary,
            backgroundColor: '#0d0a12',
            border: `1px solid ${COLORS.hairline}`,
            borderRadius: 14,
            padding: '16px 20px',
          }}
        >
          {PROMPT_EXCERPT}
        </div>
      </div>
    </AbsoluteFill>
  );
};

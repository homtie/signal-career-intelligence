import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';
import { PhoneFrame } from '../components/DeviceFrames';
import { SceneHeader } from '../components/SceneOverlays';

const LOOP_NODES = [
  { step: '1', label: 'Paste any Job JD', metric: '11 requirements parsed', color: COLORS.rose, delay: 16 },
  { step: '2', label: 'Spot Missing Skills', metric: '41% overlap · 3 critical', color: COLORS.lavender, delay: 75 },
  { step: '3', label: 'Generate Action Sprint', metric: '7 / 30 / 90-day tasks', color: COLORS.sage, delay: 145 },
  { step: '4', label: 'Ship Verifiable Proof', metric: '11 / 12 skills backed', color: COLORS.ochre, delay: 220 },
];

export const Scene06WowFactor: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const phoneSpring = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="05 · The Wow Factor"
        headline="One closed readiness loop"
        subline="From job description to sprint execution to proof—local-first on desktop and mobile."
        accentColor={COLORS.rose}
      />

      <div
        style={{
          position: 'absolute',
          top: 410,
          left: 56,
          right: 56,
          display: 'flex',
          alignItems: 'center',
          gap: 34,
        }}
      >
        {/* Left Column: Closed Loop Steps */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          {LOOP_NODES.map((node) => {
            const s = spring({
              frame: Math.max(0, frame - node.delay),
              fps,
              config: { damping: 18, stiffness: 105 },
            });
            return (
              <div
                key={node.step}
                style={{
                  opacity: interpolate(s, [0, 1], [0.25, 1]),
                  transform: `translateX(${interpolate(s, [0, 1], [-24, 0])}px)`,
                  backgroundColor: 'rgba(20, 16, 28, 0.94)',
                  border: `1px solid ${frame >= node.delay ? node.color : COLORS.hairline}`,
                  borderRadius: 20,
                  padding: '22px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  boxShadow: '0 18px 45px rgba(0,0,0,0.5)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span
                    style={{
                      fontFamily: FONTS.mono,
                      fontSize: 16,
                      fontWeight: 600,
                      color: node.color,
                      padding: '4px 10px',
                      borderRadius: 8,
                      backgroundColor: '#0d0a12',
                      border: `1px solid ${node.color}`,
                    }}
                  >
                    0{node.step}
                  </span>
                  <span
                    style={{
                      fontFamily: FONTS.sans,
                      fontSize: 25,
                      fontWeight: 600,
                      color: COLORS.inkPrimary,
                    }}
                  >
                    {node.label}
                  </span>
                </div>
                <span
                  style={{
                    fontFamily: FONTS.mono,
                    fontSize: 18,
                    color: node.color,
                    paddingLeft: 46,
                  }}
                >
                  {node.metric}
                </span>
              </div>
            );
          })}
        </div>

        {/* Right Column: Live Mobile Footage */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <PhoneFrame
            clipFile="assets/clips/07_mobile.mp4"
            width={410}
            height={870}
            opacity={interpolate(phoneSpring, [0, 1], [0, 1])}
            translateY={interpolate(phoneSpring, [0, 1], [50, 0])}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

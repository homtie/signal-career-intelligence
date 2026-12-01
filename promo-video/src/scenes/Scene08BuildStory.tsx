import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';
import { PhoneFrame } from '../components/DeviceFrames';
import { SceneHeader } from '../components/SceneOverlays';

const CODE_LINES = [
  { text: '// src/services/jobDecoderEngine.ts', color: COLORS.inkMuted },
  { text: 'export function decodeRoleDescription(', color: COLORS.lavender },
  { text: '  rawText: string, matrix: SkillItem[]', color: COLORS.inkPrimary },
  { text: '): DecodedRole {', color: COLORS.lavender },
  { text: '  const extracted = matchSkillRules(rawText);', color: COLORS.roseLight },
  { text: '  const overlap = computeMatrixFit(extracted, matrix);', color: COLORS.sage },
  { text: '  return { extracted, overlap, gapPriority };', color: COLORS.inkPrimary },
  { text: '}', color: COLORS.lavender },
];

const STACK_TAGS = ['React 19', 'TypeScript', 'Tailwind CSS', 'Recharts', 'Vite', 'Local-First'];

export const Scene08BuildStory: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const leftSpring = spring({
    frame: Math.max(0, frame - 10),
    fps,
    config: { damping: 20, stiffness: 95 },
  });

  const phoneSpring = spring({
    frame: Math.max(0, frame - 22),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="06 · Build Story"
        headline="Engineered local-first"
        subline="Deterministic client-side parsing, zero backend friction, desktop to mobile."
        accentColor={COLORS.rose}
      />

      {/* Side-by-side editorial code + real mobile device capture */}
      <div
        style={{
          position: 'absolute',
          top: 410,
          left: 56,
          right: 56,
          display: 'flex',
          alignItems: 'center',
          gap: 32,
        }}
      >
        {/* Left column: Real Code Card + Stack Tags */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
            opacity: interpolate(leftSpring, [0, 1], [0, 1]),
            transform: `translateX(${interpolate(leftSpring, [0, 1], [-40, 0])}px)`,
          }}
        >
          <div
            style={{
              backgroundColor: '#120e1a',
              border: `1px solid ${COLORS.hairlineStrong}`,
              borderRadius: 22,
              padding: '24px 26px',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 18,
                paddingBottom: 12,
                borderBottom: `1px solid ${COLORS.hairline}`,
              }}
            >
              <span style={{ fontFamily: FONTS.mono, fontSize: 16, color: COLORS.rose }}>
                jobDecoderEngine.ts
              </span>
              <span style={{ fontFamily: FONTS.mono, fontSize: 14, color: COLORS.inkMuted }}>
                348 lines · TS
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {CODE_LINES.map((line, i) => {
                const lineOpacity = interpolate(frame, [20 + i * 10, 32 + i * 10], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                });
                return (
                  <div
                    key={i}
                    style={{
                      opacity: lineOpacity,
                      fontFamily: FONTS.mono,
                      fontSize: 17,
                      lineHeight: 1.45,
                      color: line.color,
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {line.text}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tech Stack Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {STACK_TAGS.map((tag, idx) => {
              const s = spring({
                frame: Math.max(0, frame - 70 - idx * 8),
                fps,
                config: { damping: 16, stiffness: 120 },
              });
              return (
                <div
                  key={tag}
                  style={{
                    opacity: interpolate(s, [0, 1], [0, 1]),
                    transform: `scale(${interpolate(s, [0, 1], [0.9, 1])})`,
                    padding: '10px 18px',
                    borderRadius: 12,
                    backgroundColor: COLORS.bgElevated,
                    border: `1px solid ${COLORS.lavenderLine}`,
                    fontFamily: FONTS.mono,
                    fontSize: 18,
                    color: COLORS.lavenderLight,
                  }}
                >
                  {tag}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Authentic Mobile Recording */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <PhoneFrame
            clipFile="assets/clips/07_mobile.mp4"
            width={400}
            height={850}
            opacity={interpolate(phoneSpring, [0, 1], [0, 1])}
            translateY={interpolate(phoneSpring, [0, 1], [60, 0])}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

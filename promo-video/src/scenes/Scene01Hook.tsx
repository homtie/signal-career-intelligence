import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';

const JD_TAGS = [
  { text: 'PyTorch & Autograd', x: 80, y: 360, rot: -3, delay: 4 },
  { text: 'Transformers & Attention', x: 520, y: 320, rot: 2.5, delay: 10 },
  { text: 'RAG & FAISS Vector Search', x: 140, y: 490, rot: 1.8, delay: 16 },
  { text: 'ONNX · CUDA Profiling', x: 560, y: 470, rot: -2.2, delay: 22 },
  { text: 'FastAPI · Docker Serving', x: 260, y: 620, rot: 2, delay: 28 },
];

export const Scene01Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const tagsDim = interpolate(frame, [95, 130], [1, 0.12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const qSpring = spring({
    frame: Math.max(0, frame - 82),
    fps,
    config: { damping: 20, stiffness: 105 },
  });

  const badgeSpring = spring({
    frame: Math.max(0, frame - 115),
    fps,
    config: { damping: 18, stiffness: 115 },
  });

  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      {/* Immediate opening eyebrow in frame 0..90 */}
      <div
        style={{
          position: 'absolute',
          top: 120,
          left: 68,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 16px',
          borderRadius: 999,
          backgroundColor: 'rgba(26, 21, 36, 0.88)',
          border: `1px solid ${COLORS.hairlineStrong}`,
          opacity: interpolate(frame, [0, 12], [0, 1], { extrapolateRight: 'clamp' }),
        }}
      >
        <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: COLORS.ochre }} />
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 19,
            letterSpacing: '0.14em',
            color: COLORS.ochre,
          }}
        >
          40+ REQUIREMENTS · ZERO ROADMAP
        </span>
      </div>

      {/* Floating Job Description Requirement Chips */}
      <div style={{ position: 'absolute', inset: 0, opacity: tagsDim }}>
        {JD_TAGS.map((tag, idx) => {
          const s = spring({
            frame: Math.max(0, frame - tag.delay),
            fps,
            config: { damping: 18, stiffness: 110 },
          });
          const drift = Math.sin((frame + idx * 24) / 24) * 8;
          return (
            <div
              key={tag.text}
              style={{
                position: 'absolute',
                top: tag.y + drift,
                left: tag.x,
                padding: '16px 26px',
                borderRadius: 16,
                backgroundColor: 'rgba(20, 16, 28, 0.94)',
                border: `1px solid ${COLORS.hairlineStrong}`,
                boxShadow: '0 20px 50px rgba(0,0,0,0.55)',
                opacity: interpolate(s, [0, 1], [0, 1]),
                transform: `translateY(${interpolate(s, [0, 1], [28, 0])}px) rotate(${tag.rot}deg)`,
                fontFamily: FONTS.mono,
                fontSize: 22,
                color: COLORS.lavenderLight,
              }}
            >
              {tag.text}
            </div>
          );
        })}
      </div>

      {/* Core Hook Question */}
      <div
        style={{
          opacity: interpolate(qSpring, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(qSpring, [0, 1], [36, 0])}px)`,
          padding: '0 72px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 28,
          zIndex: 20,
          marginTop: 120,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.serif,
            fontSize: 102,
            lineHeight: 0.98,
            letterSpacing: '-0.025em',
            color: COLORS.inkPrimary,
          }}
        >
          How do you turn{' '}
          <span style={{ fontFamily: FONTS.serifItalic, fontStyle: 'italic', color: COLORS.rose }}>
            this
          </span>
          <br />
          into a real plan?
        </div>

        <div
          style={{
            opacity: interpolate(badgeSpring, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(badgeSpring, [0, 1], [14, 0])}px)`,
            padding: '12px 24px',
            borderRadius: 999,
            backgroundColor: 'rgba(216, 140, 154, 0.14)',
            border: `1px solid ${COLORS.hairlineStrong}`,
            fontFamily: FONTS.mono,
            fontSize: 20,
            color: COLORS.roseLight,
            letterSpacing: '0.08em',
          }}
        >
          WALL OF TEXT → ACTIONABLE PREP
        </div>
      </div>
    </AbsoluteFill>
  );
};

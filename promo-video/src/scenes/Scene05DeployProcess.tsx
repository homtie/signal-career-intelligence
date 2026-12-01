import React from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';
import { SceneHeader } from '../components/SceneOverlays';

const STEPS = [
  {
    num: '01',
    title: 'Copy Embarko Prompt',
    detail: 'Clicked "Copy deployment prompt" on embarko.ai to copy quickstart instructions.',
    accent: COLORS.rose,
    activateAt: 16,
  },
  {
    num: '02',
    title: 'Paste Into AI Coding Agent',
    detail: 'Handed the prompt directly to my AI coding agent inside the Signal workspace.',
    accent: COLORS.lavender,
    activateAt: 95,
  },
  {
    num: '03',
    title: 'Agent Builds & Ships App',
    detail: 'Bundled Vite production assets (tsc && vite build → dist/) and wrote embarko.json.',
    accent: COLORS.ochre,
    activateAt: 195,
  },
  {
    num: '04',
    title: 'Live on Its Own Embarko URL',
    detail: 'Deployed to https://signal-career-intelligence.embarko.app (HTTP 200 live).',
    accent: COLORS.sage,
    activateAt: 310,
  },
];

export const Scene05DeployProcess: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const artifactEnter = spring({
    frame: Math.max(0, frame - 220),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="04 · Deployment Workflow"
        headline="From agent to live URL"
        subline="Workflow reconstruction from Signal build files and Embarko quickstart docs."
        accentColor={COLORS.lavender}
      />

      {/* 4-Step Deployment Pipeline */}
      <div
        style={{
          position: 'absolute',
          top: 410,
          left: 60,
          right: 60,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {STEPS.map((step) => {
          const s = spring({
            frame: Math.max(0, frame - step.activateAt),
            fps,
            config: { damping: 18, stiffness: 100 },
          });
          const isActive = frame >= step.activateAt;
          return (
            <div
              key={step.num}
              style={{
                opacity: interpolate(s, [0, 1], [0.22, 1]),
                transform: `translateY(${interpolate(s, [0, 1], [24, 0])}px)`,
                backgroundColor: isActive ? 'rgba(26, 21, 36, 0.96)' : 'rgba(20, 16, 28, 0.72)',
                border: `1px solid ${isActive ? step.accent : COLORS.hairline}`,
                borderRadius: 22,
                padding: '24px 28px',
                display: 'flex',
                alignItems: 'center',
                gap: 24,
                boxShadow: isActive ? '0 20px 50px rgba(0, 0, 0, 0.55)' : 'none',
              }}
            >
              <div
                style={{
                  width: 66,
                  height: 66,
                  borderRadius: 18,
                  backgroundColor: '#0d0a12',
                  border: `1.5px solid ${step.accent}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: FONTS.mono,
                  fontSize: 24,
                  fontWeight: 600,
                  color: step.accent,
                  flexShrink: 0,
                }}
              >
                {step.num}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: 29,
                    fontWeight: 600,
                    color: COLORS.inkPrimary,
                  }}
                >
                  {step.title}
                </div>
                <div
                  style={{
                    fontFamily: FONTS.sans,
                    fontSize: 22,
                    lineHeight: 1.35,
                    color: COLORS.inkSecondary,
                  }}
                >
                  {step.detail}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Authentic Repo Artifacts Proof Box */}
      <div
        style={{
          position: 'absolute',
          top: 1095,
          left: 60,
          right: 60,
          opacity: interpolate(artifactEnter, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(artifactEnter, [0, 1], [26, 0])}px)`,
          backgroundColor: '#120e1a',
          border: `1px solid ${COLORS.hairlineStrong}`,
          borderRadius: 22,
          padding: '24px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          boxShadow: '0 24px 60px rgba(0,0,0,0.6)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontFamily: FONTS.mono, fontSize: 16, color: COLORS.sage }}>
            VERIFIED PROJECT DEPLOYMENT ARTIFACTS
          </span>
          <span style={{ fontFamily: FONTS.mono, fontSize: 15, color: COLORS.inkMuted }}>
            Signal/embarko.json · dist/
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 20,
          }}
        >
          <div
            style={{
              flex: 1,
              backgroundColor: '#0d0a12',
              border: `1px solid ${COLORS.hairline}`,
              borderRadius: 14,
              padding: '16px 20px',
              fontFamily: FONTS.mono,
              fontSize: 18,
              lineHeight: 1.5,
              color: COLORS.roseLight,
              whiteSpace: 'pre-wrap',
            }}
          >
            {`// embarko.json\n{\n  "appId": "cmx27x1up168inc5gdiqklq4z"\n}`}
          </div>
          <div
            style={{
              flex: 1,
              backgroundColor: '#0d0a12',
              border: `1px solid ${COLORS.hairline}`,
              borderRadius: 14,
              padding: '16px 20px',
              fontFamily: FONTS.mono,
              fontSize: 18,
              lineHeight: 1.5,
              color: COLORS.sage,
              whiteSpace: 'pre-wrap',
            }}
          >
            {`// vite production build\ntsc && vite build → dist/\n✓ 2625 modules · live`}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

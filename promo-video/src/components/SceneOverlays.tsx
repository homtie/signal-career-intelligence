import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS, FONTS } from '../theme';

interface SceneHeaderProps {
  eyebrow: string;
  headline: string;
  subline?: string;
  accentColor?: string;
}

export const SceneHeader: React.FC<SceneHeaderProps> = ({
  eyebrow,
  headline,
  subline,
  accentColor = COLORS.rose,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 110, mass: 0.9 },
  });

  const opacity = interpolate(enter, [0, 1], [0, 1]);
  const translateY = interpolate(enter, [0, 1], [24, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 108,
        left: 68,
        right: 68,
        opacity,
        transform: `translateY(${translateY}px)`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 14,
        zIndex: 30,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 16px',
          borderRadius: 999,
          backgroundColor: 'rgba(26, 21, 36, 0.85)',
          border: `1px solid ${COLORS.hairlineStrong}`,
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: accentColor,
          }}
        />
        <span
          style={{
            fontFamily: FONTS.mono,
            fontSize: 19,
            fontWeight: 500,
            letterSpacing: '0.14em',
            color: accentColor,
            textTransform: 'uppercase',
          }}
        >
          {eyebrow}
        </span>
      </div>

      <h2
        style={{
          margin: 0,
          fontFamily: FONTS.serif,
          fontSize: 82,
          fontWeight: 400,
          lineHeight: 0.98,
          letterSpacing: '-0.02em',
          color: COLORS.inkPrimary,
        }}
      >
        {headline}
      </h2>

      {subline ? (
        <p
          style={{
            margin: 0,
            fontFamily: FONTS.sans,
            fontSize: 27,
            lineHeight: 1.4,
            color: COLORS.inkSecondary,
            maxWidth: 880,
          }}
        >
          {subline}
        </p>
      ) : null}
    </div>
  );
};

interface CalloutPillProps {
  label: string;
  value: string;
  color?: string;
  delay?: number;
  style?: React.CSSProperties;
}

export const CalloutPill: React.FC<CalloutPillProps> = ({
  label,
  value,
  color = COLORS.rose,
  delay = 20,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const s = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  return (
    <div
      style={{
        opacity: interpolate(s, [0, 1], [0, 1]),
        transform: `translateY(${interpolate(s, [0, 1], [18, 0])}px) scale(${interpolate(s, [0, 1], [0.94, 1])})`,
        backgroundColor: 'rgba(20, 16, 28, 0.92)',
        border: `1px solid ${COLORS.hairlineStrong}`,
        borderRadius: 18,
        padding: '16px 22px',
        boxShadow: '0 20px 50px rgba(0, 0, 0, 0.55)',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        ...style,
      }}
    >
      <span
        style={{
          fontFamily: FONTS.mono,
          fontSize: 16,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: COLORS.inkMuted,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontFamily: FONTS.sans,
          fontSize: 28,
          fontWeight: 600,
          color,
        }}
      >
        {value}
      </span>
    </div>
  );
};

export const SignalMark: React.FC<{ size?: number; color?: string }> = ({
  size = 56,
  color = COLORS.rose,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
  </svg>
);

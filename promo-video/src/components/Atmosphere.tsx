import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS } from '../theme';

export const Atmosphere: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = frame / durationInFrames;
  const roseX = 18 + Math.sin(progress * Math.PI * 2) * 14;
  const roseY = 16 + Math.cos(progress * Math.PI * 2) * 8;
  const lavX = 82 - Math.sin(progress * Math.PI * 2) * 14;
  const lavY = 78 + Math.sin(progress * Math.PI * 2) * 10;

  const gridOpacity = interpolate(Math.sin(progress * Math.PI * 4), [-1, 1], [0.03, 0.055]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgCanvas,
        overflow: 'hidden',
      }}
    >
      {/* Subtle drifting radial glows matching SIGNAL workspace canvas */}
      <div
        style={{
          position: 'absolute',
          inset: -200,
          backgroundImage: `
            radial-gradient(ellipse 68% 42% at ${roseX}% ${roseY}%, rgba(216, 140, 154, 0.14), transparent 70%),
            radial-gradient(ellipse 65% 44% at ${lavX}% ${lavY}%, rgba(123, 103, 168, 0.14), transparent 72%),
            radial-gradient(circle at 50% 50%, rgba(26, 21, 36, 0.5), rgba(13, 10, 18, 0.95))
          `,
        }}
      />

      {/* Fine editorial grid lines */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: gridOpacity,
          backgroundImage: `
            linear-gradient(to right, rgba(216, 140, 154, 0.5) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(184, 168, 216, 0.45) 1px, transparent 1px)
          `,
          backgroundSize: '90px 90px',
          maskImage: 'radial-gradient(ellipse 85% 75% at 50% 50%, black 20%, transparent 90%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 50%, black 20%, transparent 90%)',
        }}
      />

      {/* Subtle top & bottom vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(13,10,18,0.55) 0%, transparent 18%, transparent 80%, rgba(13,10,18,0.75) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};

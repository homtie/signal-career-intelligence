import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { COLORS, FONTS } from '../theme';
import { SceneConfig } from '../timeline';

interface EditorialCaptionsProps {
  scene: SceneConfig;
}

export const EditorialCaptions: React.FC<EditorialCaptionsProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const relFrame = frame - scene.voDelayFrames;
  if (relFrame < -4 || relFrame > scene.voDurationFrames + 12) {
    return null;
  }

  const progress = Math.max(0, Math.min(1, relFrame / scene.voDurationFrames));
  const activeCaption =
    scene.captions.find((c) => progress >= c.startRatio && progress <= c.endRatio) ||
    scene.captions[scene.captions.length - 1];

  if (!activeCaption) return null;

  const captionStartFrame = activeCaption.startRatio * scene.voDurationFrames;
  const captionEndFrame = activeCaption.endRatio * scene.voDurationFrames;

  const fadeIn = interpolate(relFrame - captionStartFrame, [0, 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeOut = interpolate(captionEndFrame - relFrame, [0, 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = Math.min(fadeIn, fadeOut);
  const y = interpolate(fadeIn, [0, 1], [10, 0]);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 128,
        left: 64,
        right: 64,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${y}px)`,
          backgroundColor: 'rgba(13, 10, 18, 0.86)',
          border: `1px solid ${COLORS.hairlineStrong}`,
          borderRadius: 18,
          padding: '16px 28px',
          maxWidth: 920,
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.55)',
          backdropFilter: 'blur(12px)',
          textAlign: 'center',
        }}
      >
        <span
          style={{
            fontFamily: FONTS.sans,
            fontSize: 33,
            fontWeight: 500,
            lineHeight: 1.35,
            color: COLORS.inkPrimary,
            letterSpacing: '-0.01em',
          }}
        >
          {activeCaption.text}
        </span>
      </div>
    </div>
  );
};

import React from 'react';
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { COLORS } from '../theme';
import { DesktopWindow } from '../components/DeviceFrames';
import { CalloutPill, SceneHeader } from '../components/SceneOverlays';

export const Scene03ADecoderGap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const splitFrame = Math.floor(durationInFrames * 0.52);

  const winEnter = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 20, stiffness: 90 },
  });

  const clip1Opacity = interpolate(frame, [splitFrame - 12, splitFrame + 4], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const clip2Opacity = interpolate(frame, [splitFrame - 8, splitFrame + 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const zoom = interpolate(frame, [0, durationInFrames], [1.0, 1.06], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill>
      <SceneHeader
        eyebrow="02 · What I Built"
        headline="Role Decoder & Skill Matrix"
        subline="Parse technical requirements from any JD and map gaps across six domains."
        accentColor={COLORS.rose}
      />

      {/* Part 1: Role Decoder real footage */}
      {frame < splitFrame + 10 ? (
        <div
          style={{
            position: 'absolute',
            top: 410,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            opacity: clip1Opacity * interpolate(winEnter, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(winEnter, [0, 1], [50, 0])}px)`,
          }}
        >
          <DesktopWindow
            clipFile="assets/clips/02_role_decoder.mp4"
            width={960}
            height={600}
            playbackRate={1.45}
            scale={zoom}
          />
        </div>
      ) : null}

      {/* Part 2: Skill Gap Matrix real footage */}
      {frame >= splitFrame - 10 ? (
        <Sequence from={splitFrame - 10} layout="none">
          <div
            style={{
              position: 'absolute',
              top: 410,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
              opacity: clip2Opacity,
            }}
          >
            <DesktopWindow
              clipFile="assets/clips/03_skill_gap.mp4"
              width={960}
              height={600}
              playbackRate={1.45}
              scale={zoom}
            />
          </div>
        </Sequence>
      ) : null}

      <div
        style={{
          position: 'absolute',
          top: 1120,
          left: 60,
          right: 60,
          display: 'flex',
          gap: 24,
        }}
      >
        <CalloutPill
          label="ROLE DECODER"
          value="41% Overlap · 11 Skills"
          color={COLORS.roseLight}
          delay={30}
          style={{ flex: 1 }}
        />
        <CalloutPill
          label="SKILL GAP MATRIX"
          value="0–5 Scale · 3 Critical"
          color={COLORS.lavender}
          delay={180}
          style={{ flex: 1 }}
        />
      </div>
    </AbsoluteFill>
  );
};

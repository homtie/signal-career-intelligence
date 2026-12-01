import React from 'react';
import { OffthreadVideo, staticFile } from 'remotion';
import { COLORS, FONTS } from '../theme';

interface DesktopWindowProps {
  clipFile: string;
  url?: string;
  scale?: number;
  panX?: number;
  panY?: number;
  playbackRate?: number;
  startFrom?: number;
  width?: number;
  height?: number;
  opacity?: number;
  translateY?: number;
  rotateX?: number;
  spotlight?: React.ReactNode;
}

export const DesktopWindow: React.FC<DesktopWindowProps> = ({
  clipFile,
  url = 'signal-career-intelligence.embarko.app',
  scale = 1,
  panX = 0,
  panY = 0,
  playbackRate = 1,
  startFrom = 0,
  width = 960,
  height = 840,
  opacity = 1,
  translateY = 0,
  rotateX = 0,
  spotlight,
}) => {
  return (
    <div
      style={{
        width,
        opacity,
        transform: `translateY(${translateY}px) perspective(1600px) rotateX(${rotateX}deg)`,
        borderRadius: 24,
        backgroundColor: COLORS.bgSurface,
        border: `1px solid ${COLORS.hairlineStrong}`,
        boxShadow:
          '0 40px 100px rgba(0, 0, 0, 0.72), 0 0 80px rgba(216, 140, 154, 0.12)',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Clean Browser Bar */}
      <div
        style={{
          height: 50,
          backgroundColor: '#120e1a',
          borderBottom: `1px solid ${COLORS.hairline}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 20px',
        }}
      >
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: '50%',
              backgroundColor: 'rgba(216, 140, 154, 0.55)',
            }}
          />
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: '50%',
              backgroundColor: 'rgba(221, 178, 107, 0.45)',
            }}
          />
          <span
            style={{
              width: 11,
              height: 11,
              borderRadius: '50%',
              backgroundColor: 'rgba(124, 196, 160, 0.45)',
            }}
          />
        </div>

        <div
          style={{
            padding: '5px 18px',
            borderRadius: 999,
            backgroundColor: 'rgba(26, 21, 36, 0.9)',
            border: `1px solid ${COLORS.hairline}`,
            fontFamily: FONTS.mono,
            fontSize: 15,
            color: COLORS.inkSecondary,
            letterSpacing: '0.01em',
          }}
        >
          {url}
        </div>

        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 12,
            color: COLORS.sage,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          ● LIVE
        </div>
      </div>

      {/* Viewport with controlled pan/zoom camera */}
      <div
        style={{
          width: '100%',
          height,
          overflow: 'hidden',
          position: 'relative',
          backgroundColor: COLORS.bgCanvas,
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            transform: `translate(${panX}px, ${panY}px) scale(${scale})`,
            transformOrigin: 'center center',
          }}
        >
          <OffthreadVideo
            src={staticFile(clipFile)}
            muted
            playbackRate={playbackRate}
            startFrom={startFrom}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'top center',
            }}
          />
        </div>
        {spotlight}
      </div>
    </div>
  );
};

interface PhoneFrameProps {
  clipFile: string;
  width?: number;
  height?: number;
  opacity?: number;
  translateY?: number;
  scale?: number;
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({
  clipFile,
  width = 430,
  height = 900,
  opacity = 1,
  translateY = 0,
  scale = 1,
}) => {
  return (
    <div
      style={{
        width,
        height,
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        borderRadius: 46,
        padding: 12,
        backgroundColor: '#1b1626',
        border: `2px solid ${COLORS.hairlineStrong}`,
        boxShadow:
          '0 36px 90px rgba(0, 0, 0, 0.78), 0 0 60px rgba(184, 168, 216, 0.14)',
        position: 'relative',
      }}
    >
      {/* Minimal bezel speaker slit above screen */}
      <div
        style={{
          position: 'absolute',
          top: 4,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 72,
          height: 5,
          borderRadius: 999,
          backgroundColor: '#09070d',
          zIndex: 10,
        }}
      />
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 36,
          overflow: 'hidden',
          backgroundColor: COLORS.bgCanvas,
        }}
      >
        <OffthreadVideo
          src={staticFile(clipFile)}
          muted
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'top center',
          }}
        />
      </div>
    </div>
  );
};

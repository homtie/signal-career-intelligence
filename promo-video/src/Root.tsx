import React from 'react';
import { Composition } from 'remotion';
import { SignalPromo } from './SignalPromo';
import { FPS, TOTAL_FRAMES } from './timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SignalPromo"
      component={SignalPromo}
      durationInFrames={TOTAL_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};

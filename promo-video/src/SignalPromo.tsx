import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile } from 'remotion';
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { Atmosphere } from './components/Atmosphere';
import { EditorialCaptions } from './components/EditorialCaptions';
import { SCENES, TOTAL_FRAMES, TRANSITION_FRAMES, VO_WINDOWS } from './timeline';
import { Scene01Hook } from './scenes/Scene01Hook';
import { Scene02WhoWhy } from './scenes/Scene02WhoWhy';
import { Scene03ADecoderGap } from './scenes/Scene03ADecoderGap';
import { Scene03BSprintProof } from './scenes/Scene03BSprintProof';
import { Scene03CLabAnalytics } from './scenes/Scene03CLabAnalytics';
import { Scene04EmbarkoExp } from './scenes/Scene04EmbarkoExp';
import { Scene05DeployProcess } from './scenes/Scene05DeployProcess';
import { Scene06WowFactor } from './scenes/Scene06WowFactor';
import { Scene07LiveProduct } from './scenes/Scene07LiveProduct';
import { Scene08Ending } from './scenes/Scene08Ending';

const SCENE_COMPONENTS = [
  Scene01Hook,
  Scene02WhoWhy,
  Scene03ADecoderGap,
  Scene03BSprintProof,
  Scene03CLabAnalytics,
  Scene04EmbarkoExp,
  Scene05DeployProcess,
  Scene06WowFactor,
  Scene07LiveProduct,
  Scene08Ending,
];

function computeMusicVolume(frame: number): number {
  const fadeOut = interpolate(frame, [TOTAL_FRAMES - 48, TOTAL_FRAMES], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fadeIn = interpolate(frame, [0, 30], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  let duck = 1.0;
  for (const win of VO_WINDOWS) {
    if (frame >= win.start - 10 && frame <= win.end + 10) {
      const enterDuck = interpolate(frame, [win.start - 10, win.start + 4], [1, 0.4], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const exitDuck = interpolate(frame, [win.end - 4, win.end + 10], [0.4, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      duck = Math.min(duck, Math.max(enterDuck, exitDuck));
    }
  }

  return 0.34 * duck * fadeIn * fadeOut;
}

export const SignalPromo: React.FC = () => {
  const sceneStarts: number[] = [];
  let cursor = 0;
  SCENES.forEach((scene, idx) => {
    sceneStarts.push(cursor);
    cursor += scene.durationInFrames - (idx < SCENES.length - 1 ? TRANSITION_FRAMES : 0);
  });

  return (
    <AbsoluteFill>
      <Atmosphere />

      {/* Extended 145s Ambient Soundtrack with smooth voiceover ducking */}
      <Audio src={staticFile('assets/audio/soundtrack_v2.mp3')} volume={computeMusicVolume} />

      {/* Subtle SFX cues */}
      <Sequence from={82} durationInFrames={45}>
        <Audio src={staticFile('assets/audio/sfx_boom.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={sceneStarts[1] + 6} durationInFrames={40}>
        <Audio src={staticFile('assets/audio/sfx_chime.mp3')} volume={0.34} />
      </Sequence>
      <Sequence from={sceneStarts[5] + 44} durationInFrames={15}>
        <Audio src={staticFile('assets/audio/sfx_click.mp3')} volume={0.4} />
      </Sequence>
      <Sequence from={sceneStarts[6] + 16} durationInFrames={18}>
        <Audio src={staticFile('assets/audio/sfx_whoosh.mp3')} volume={0.35} />
      </Sequence>
      <Sequence from={sceneStarts[9] + 4} durationInFrames={45}>
        <Audio src={staticFile('assets/audio/sfx_chime.mp3')} volume={0.42} />
      </Sequence>

      <TransitionSeries>
        {SCENES.map((scene, idx) => {
          const Comp = SCENE_COMPONENTS[idx];
          const isSlide = idx === 2 || idx === 5 || idx === 7;
          const presentation = isSlide ? slide({ direction: 'from-right' }) : fade();

          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
                <AbsoluteFill>
                  <Comp />
                  <EditorialCaptions scene={scene} />
                  <Sequence from={scene.voDelayFrames} durationInFrames={scene.voDurationFrames + 8}>
                    <Audio src={staticFile(scene.voFile)} volume={0.98} />
                  </Sequence>
                </AbsoluteFill>
              </TransitionSeries.Sequence>

              {idx < SCENES.length - 1 ? (
                <TransitionSeries.Transition
                  presentation={presentation as any}
                  timing={linearTiming({ durationInFrames: TRANSITION_FRAMES })}
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
  );
};

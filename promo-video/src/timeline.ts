import voMetadata from './voMetadataV2.json';

export const FPS = 30;
export const TRANSITION_FRAMES = 15;

export interface VoSegment {
  id: string;
  text: string;
  file: string;
  durationSec: number;
}

export interface SceneConfig {
  id: string;
  label: string;
  title: string;
  voFile: string;
  voDelayFrames: number;
  voDurationFrames: number;
  durationInFrames: number;
  captions: { text: string; startRatio: number; endRatio: number }[];
}

const SCENE_SPECS: {
  id: string;
  label: string;
  title: string;
  voDelayFrames: number;
  tailFrames: number;
  captions: string[];
}[] = [
  {
    id: '01_hook',
    label: '01 · THE PROBLEM',
    title: 'From job post to plan',
    voDelayFrames: 12,
    tailFrames: 28,
    captions: [
      'Every job description lists dozens of tools and requirements—',
      'but turning that wall of text into a real preparation plan is exhausting.',
    ],
  },
  {
    id: '02_who_why',
    label: '02 · WHO I AM & WHY SIGNAL',
    title: 'Built by a student builder',
    voDelayFrames: 14,
    tailFrames: 30,
    captions: [
      "I'm a computer science and engineering student exploring AI and software development,",
      'and I built SIGNAL because I kept guessing what to learn next',
      'instead of measuring where I actually stood.',
    ],
  },
  {
    id: '03a_decoder_gap',
    label: '03 · WHAT I BUILT',
    title: 'Role Decoder & Skill Matrix',
    voDelayFrames: 14,
    tailFrames: 30,
    captions: [
      'SIGNAL is a local-first career workspace.',
      'Paste any job description into the Role Decoder to score matrix overlap—',
      'then map every critical gap across six engineering domains.',
    ],
  },
  {
    id: '03b_sprint_proof',
    label: '03 · WHAT I BUILT',
    title: 'Sprint Planner & Proof Vault',
    voDelayFrames: 14,
    tailFrames: 30,
    captions: [
      'From those gaps, SIGNAL generates a 7, 30, or 90-day sprint with daily tasks,',
      'while the Proof Vault links your real projects and repos directly to skills.',
    ],
  },
  {
    id: '03c_lab_analytics',
    label: '03 · WHAT I BUILT',
    title: 'Interview Lab & Analytics',
    voDelayFrames: 14,
    tailFrames: 32,
    captions: [
      'You can also rehearse timed answers with a STAR rubric in the Interview Lab',
      'and track your progress in Analytics.',
    ],
  },
  {
    id: '04_embarko_exp',
    label: '04 · USING EMBARKO',
    title: 'One prompt, zero setup',
    voDelayFrames: 14,
    tailFrames: 28,
    captions: [
      'Once SIGNAL worked locally, I wanted it live without wrestling with servers.',
      'On embarko.ai, I clicked Copy deployment prompt—',
      'and that one prompt replaced an entire deployment pipeline.',
    ],
  },
  {
    id: '05_deploy_process',
    label: '05 · DEPLOYMENT FLOW',
    title: 'Prompt to live URL',
    voDelayFrames: 14,
    tailFrames: 30,
    captions: [
      'I pasted the Embarko prompt straight into my AI coding agent.',
      'My agent bundled the Vite app, registered it in embarko.json,',
      'and shipped SIGNAL live onto its own Embarko URL.',
    ],
  },
  {
    id: '06_wow_factor',
    label: '06 · THE WOW FACTOR',
    title: 'Closed readiness loop',
    voDelayFrames: 14,
    tailFrames: 28,
    captions: [
      'What makes SIGNAL click is the closed loop:',
      'paste a role, spot missing skills in seconds, generate a sprint, and ship proof—',
      'fast and responsive on desktop and mobile.',
    ],
  },
  {
    id: '07_live_product',
    label: '07 · LIVE PRODUCT',
    title: 'Live on Embarko',
    voDelayFrames: 14,
    tailFrames: 30,
    captions: [
      'And here it is running live in production',
      'at signal-career-intelligence.embarko.app—hosted through Embarko.',
    ],
  },
  {
    id: '08_ending',
    label: 'SIGNAL × EMBARKO',
    title: 'Deploy With Embarko',
    voDelayFrames: 12,
    tailFrames: 76,
    captions: [
      'SIGNAL—Career Intelligence, live on Embarko.',
      '#DeployWithEmbarko',
    ],
  },
];

function buildCaptionTimings(lines: string[]) {
  const totalChars = lines.reduce((sum, l) => sum + l.length, 0);
  let acc = 0;
  return lines.map((text) => {
    const startRatio = acc / totalChars;
    acc += text.length;
    const endRatio = acc / totalChars;
    return { text, startRatio, endRatio };
  });
}

export const SCENES: SceneConfig[] = SCENE_SPECS.map((spec) => {
  const vo = (voMetadata as VoSegment[]).find((m) => m.id === spec.id);
  const voDurationFrames = vo ? Math.ceil(vo.durationSec * FPS) : 240;
  return {
    id: spec.id,
    label: spec.label,
    title: spec.title,
    voFile: vo ? vo.file : `assets/audio_v2/${spec.id}.mp3`,
    voDelayFrames: spec.voDelayFrames,
    voDurationFrames,
    durationInFrames: spec.voDelayFrames + voDurationFrames + spec.tailFrames,
    captions: buildCaptionTimings(spec.captions),
  };
});

export const TOTAL_FRAMES =
  SCENES.reduce((acc, s) => acc + s.durationInFrames, 0) -
  (SCENES.length - 1) * TRANSITION_FRAMES;

export const VO_WINDOWS: { start: number; end: number }[] = (() => {
  const windows: { start: number; end: number }[] = [];
  let cursor = 0;
  SCENES.forEach((scene, idx) => {
    windows.push({
      start: cursor + scene.voDelayFrames,
      end: cursor + scene.voDelayFrames + scene.voDurationFrames,
    });
    cursor += scene.durationInFrames - (idx < SCENES.length - 1 ? TRANSITION_FRAMES : 0);
  });
  return windows;
})();

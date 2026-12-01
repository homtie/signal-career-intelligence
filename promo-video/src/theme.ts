import { loadFont as loadInstrumentSerif } from '@remotion/google-fonts/InstrumentSerif';
import { loadFont as loadPlusJakartaSans } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadJetBrainsMono } from '@remotion/google-fonts/JetBrainsMono';

const instrument = loadInstrumentSerif('normal', {
  weights: ['400'],
  subsets: ['latin'],
});

const instrumentItalic = loadInstrumentSerif('italic', {
  weights: ['400'],
  subsets: ['latin'],
});

const jakarta = loadPlusJakartaSans('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
});

const mono = loadJetBrainsMono('normal', {
  weights: ['400', '500', '600'],
  subsets: ['latin'],
});

export const FONTS = {
  serif: instrument.fontFamily,
  serifItalic: instrumentItalic.fontFamily,
  sans: jakarta.fontFamily,
  mono: mono.fontFamily,
};

export const COLORS = {
  bgCanvas: '#0d0a12',
  bgSurface: '#14101c',
  bgElevated: '#1a1524',
  bgCard: '#221c2e',
  rose: '#d88c9a',
  roseLight: '#f1cfd6',
  roseMuted: '#a75767',
  lavender: '#b8a8d8',
  lavenderLight: '#d4cae6',
  lavenderDeep: '#7b67a8',
  sage: '#7cc4a0',
  ochre: '#ddb26b',
  inkPrimary: '#f3efe9',
  inkSecondary: '#b8b0be',
  inkMuted: '#7f778a',
  hairline: 'rgba(216, 140, 154, 0.16)',
  hairlineStrong: 'rgba(216, 140, 154, 0.34)',
  lavenderLine: 'rgba(184, 168, 216, 0.2)',
};

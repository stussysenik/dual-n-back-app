// Semantic tokens, both appearances — port of modules/theme.lua (spec table verbatim).
// One accent (defaults to ink/paper), no second hue.

export type Appearance = 'light' | 'dark';

export interface Tokens {
  appearance: Appearance;
  canvas: string;
  surface: string;
  text: string;
  textMuted: string;
  hairline: string;
  hairlineStrong: string;
  inverse: string;
  onInverse: string;
  accent: string;
}

const LIGHT: Tokens = {
  appearance: 'light',
  canvas: '#fcfcfc',
  surface: '#f4f4f4',
  text: '#1c1c1c',
  textMuted: '#6e6e6e',
  hairline: '#e1e1e1',
  hairlineStrong: '#c9c9c9',
  inverse: '#1c1c1c',
  onInverse: '#fcfcfc',
  accent: '#1c1c1c',
};

const DARK: Tokens = {
  appearance: 'dark',
  canvas: '#000000',
  surface: '#101010',
  text: '#f2f2f2',
  textMuted: '#8a8a8a',
  hairline: '#1f1f1f',
  hairlineStrong: '#2b2b2b',
  inverse: '#f2f2f2',
  onInverse: '#000000',
  accent: '#f2f2f2',
};

export const resolve = (appearance: Appearance): Tokens =>
  appearance === 'dark' ? DARK : LIGHT;

export const TYPE = {
  micro: 11,
  label: 13,
  body: 15,
  title: 17,
  statement: 26,
  heading: 22,
  numeral: 56,
} as const;

export const SPACE = 4; // 4-pt grid

export const FONTS = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  semiBold: 'Inter-SemiBold',
} as const;

export const fontFiles = {
  [FONTS.regular]: require('../../assets/Inter-Regular.ttf'),
  [FONTS.medium]: require('../../assets/Inter-Medium.ttf'),
  [FONTS.semiBold]: require('../../assets/Inter-SemiBold.ttf'),
};

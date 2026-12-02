import { useColorScheme } from 'react-native';
import type { Certainty } from './types';
export { CERTAINTY_RANK } from './constants';

// Brand colors from the design system.
export const PURPLE = '#534AB7';
export const PURPLE_LIGHT = '#EEEDFE';
export const PURPLE_BORDER = '#AFA9EC';

/** Neutral fill for days where friends are travelling. Never per-friend colors. */
export const FRIEND_FILL = 'rgba(120,113,160,0.18)';
export const FRIEND_FILL_DARK = 'rgba(160,153,210,0.26)';

/** Ring colors are reserved for the user's OWN trips only. */
export const RING: Record<Certainty, string> = {
  confirmed: '#1A5C38',
  likely: '#CC5500',
  tentative: '#8b0000',
};
/** Brighter ring colors for dark mode so they stay visible on dark backgrounds. */
export const RING_DARK: Record<Certainty, string> = {
  confirmed: '#3FAF72',
  likely: '#F07A2A',
  tentative: '#E04848',
};

export const CERTAINTY_LABEL: Record<Certainty, string> = {
  confirmed: 'Basically confirmed',
  likely: 'Pretty likely',
  tentative: 'Just thinking about it',
};
export const CERTAINTY_SHORT: Record<Certainty, string> = {
  confirmed: 'Confirmed',
  likely: 'Likely',
  tentative: 'Maybe',
};

export const TAG: Record<Certainty, { bg: string; fg: string }> = {
  confirmed: { bg: '#E1F5EE', fg: '#0F6E56' },
  likely: { bg: '#EEEDFE', fg: '#534AB7' },
  tentative: { bg: '#F1EFE8', fg: '#5F5E5A' },
};
export const TAG_DARK: Record<Certainty, { bg: string; fg: string }> = {
  confirmed: { bg: '#0F3B2E', fg: '#7FD8B6' },
  likely: { bg: '#2B2760', fg: '#C3BEF7' },
  tentative: { bg: '#34332F', fg: '#C9C7BF' },
};

export interface Palette {
  dark: boolean;
  bg: string;
  card: string;
  cardAlt: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  primarySoft: string;
  primaryBorder: string;
  onPrimary: string;
  friendFill: string;
  ring: Record<Certainty, string>;
  tag: Record<Certainty, { bg: string; fg: string }>;
  danger: string;
}

const light: Palette = {
  dark: false,
  bg: '#F7F6F2',
  card: '#FFFFFF',
  cardAlt: '#F1EFE8',
  text: '#1F1E1C',
  muted: '#6E6C66',
  border: '#DAD7CE',
  primary: PURPLE,
  primarySoft: PURPLE_LIGHT,
  primaryBorder: PURPLE_BORDER,
  onPrimary: '#FFFFFF',
  friendFill: FRIEND_FILL,
  ring: RING,
  tag: TAG,
  danger: '#B42318',
};

const dark: Palette = {
  dark: true,
  bg: '#141317',
  card: '#1E1D23',
  cardAlt: '#29272F',
  text: '#EFEDF5',
  muted: '#A3A0AD',
  border: '#3A3842',
  primary: '#8C84E8',
  primarySoft: '#2B2760',
  primaryBorder: '#5B53B8',
  onPrimary: '#14121F',
  friendFill: FRIEND_FILL_DARK,
  ring: RING_DARK,
  tag: TAG_DARK,
  danger: '#F97066',
};

export function useTheme(): Palette {
  return useColorScheme() === 'dark' ? dark : light;
}

export const RADIUS = 16;
export const HAIRLINE = 0.5;

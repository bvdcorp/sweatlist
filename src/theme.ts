// Pink-and-white look from the Sweatlist mockup. One place for every color,
// radius and font name so screens stay consistent.
export const colors = {
  bg: '#FFFFFF',
  primary: '#D6336C', // buttons, high scores, active tab (white text 4.6:1, passes AA)
  deep: '#B8285A', // pink text on blush
  blush: '#FFF5F9', // soft card and chip fill
  border: '#F9E1EA',
  soft: '#F9B3CB', // mid scores, avatars
  softInk: '#5A1030', // text on soft pink
  avatar: '#FFE7F0',
  ink: '#2B1A22',
  mute: '#7A5C68',
  grey: '#E9E1E5',
  white: '#FFFFFF',
};

export const radius = { card: 20, big: 24, pill: 999 };

/** Nunito weights loaded in app/_layout.tsx. Use with <T w={...}>. */
export const fonts = {
  600: 'Nunito_600SemiBold',
  700: 'Nunito_700Bold',
  800: 'Nunito_800ExtraBold',
  900: 'Nunito_900Black',
} as const;

export type Weight = keyof typeof fonts;

/** Score bubble colors: deep pink for 8.5+, soft pink for 6+, grey below. */
export function scoreColors(score: number): { bg: string; fg: string } {
  if (score >= 8.5) return { bg: colors.primary, fg: colors.white };
  if (score >= 6) return { bg: colors.soft, fg: colors.softInk };
  return { bg: colors.grey, fg: colors.ink };
}

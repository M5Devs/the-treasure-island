export const COLORS = {
  seaDeep: 0x07314f,
  seaMid: 0x0b4a72,
  sea: 0x11628f,
  seaLight: 0x1b7cab,
  seaFoam: 0xbfe9f5,
  sky: 0x8fd8ea,
  sand: 0xf2d08a,
  sandDark: 0xd9b06a,
  sandShadow: 0xb98f52,
  grass: 0x63c46b,
  grassDark: 0x3f9e52,
  wood: 0x9a6431,
  woodDark: 0x66401b,
  woodLight: 0xc08a4e,
  gold: 0xffc93c,
  goldDark: 0xd99a12,
  goldLight: 0xffe9a8,
  ink: 0x0d2a3f,
  inkSoft: 0x24506b,
  white: 0xffffff,
  cream: 0xfff6df,
  creamDark: 0xe8d6ae,
  red: 0xe4572e,
  redDark: 0xb03a1b,
  blue: 0x2f80ed,
  blueDark: 0x1b5bb5,
  green: 0x4caf50,
  greenDark: 0x2f7d33,
  purple: 0x8e6bd8,
  purpleDark: 0x6446a8,
  teal: 0x21b3a8,
  tealDark: 0x157a72,
  grey: 0x9fb3c0,
  greyDark: 0x6f8593,
  greyLight: 0xc8d6de,
} as const;

export function hex(color: number): string {
  return `#${color.toString(16).padStart(6, '0')}`;
}

/** Bakes a lighter (amount > 0) or darker (amount < 0) variant of a colour. */
export function shade(color: number, amount: number): number {
  const r = (color >> 16) & 0xff;
  const g = (color >> 8) & 0xff;
  const b = color & 0xff;
  const mix = (channel: number) =>
    Math.max(0, Math.min(255, Math.round(amount >= 0 ? channel + (255 - channel) * amount : channel * (1 + amount))));
  return (mix(r) << 16) | (mix(g) << 8) | mix(b);
}

export function withAlpha(color: number, alpha: number): string {
  const r = (color >> 16) & 0xff;
  const g = (color >> 8) & 0xff;
  const b = color & 0xff;
  return `rgba(${r},${g},${b},${alpha})`;
}

export const RADIUS = 26;

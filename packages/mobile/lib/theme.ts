export const C = {
  black: '#000000',
  white: '#F5F2ED',
  dim: '#888888',
  ghost: '#222222',
  line: '#1C1C1C',
  lovedBg: '#0F1A0F',
  lovedText: '#A8C8A8',
  mehBg: '#1A1A0A',
  mehText: '#C8C8A8',
  bouncedBg: '#1A0A0A',
  bouncedText: '#C8A8A8',
};

export const F = {
  serif: 'EBGaramond_700Bold',
  serifReg: 'EBGaramond_400Regular',
  mono: 'GeistMono_400Regular',
  monoBold: 'GeistMono_700Bold',
};

export const S = {
  hero: 96,
  display: 64,
  large: 40,
  title: 24,
  body: 16,
  label: 11,
  ph: 24,
  pt: 64,
  section: 52,
  gap: 24,
};

export const sentimentBg: Record<string, string> = {
  loved: C.lovedBg,
  meh: C.mehBg,
  bounced: C.bouncedBg,
};

export const sentimentText: Record<string, string> = {
  loved: C.lovedText,
  meh: C.mehText,
  bounced: C.bouncedText,
};

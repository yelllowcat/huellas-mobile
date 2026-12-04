/**
 * Huellas — Warm Community Pet Care color tokens
 * Derived directly from the Google Stitch design system.
 */
export const colors = {
  // Brand
  terracotta: '#C86D51',
  terracottaHover: '#B65F44',
  terracottaDisabled: '#D99B87',
  terracottaSoft: '#FFEDE8',
  primaryDeep: '#97472E',

  // Surfaces
  softCream: '#FAF7F2',
  warmSand: '#F3EDE4',
  sandWatermark: '#EFE8DC',
  cardWhite: '#FFFFFF',
  surfaceVariant: '#F3F0EB',

  // Borders & Outlines
  sandBorder: '#E6DDD0',
  outline: '#979084',
  lightOutline: '#ABA396',

  // Text
  warmCharcoal: '#2B2623',
  warmTaupe: '#635E53',
  onPrimary: '#FFFFFF',

  // Semantic
  brickRed: '#B84A39',
  errorBg: '#FFEDEA',
  errorText: '#842417',

  // Status badges
  statusLostBg: '#FBF0E4',
  statusLostText: '#8F4D12',
  statusAdoptionBg: '#EAF2EF',
  statusAdoptionText: '#356356',
} as const;

export type ColorName = keyof typeof colors;

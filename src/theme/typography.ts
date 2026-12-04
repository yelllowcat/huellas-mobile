import { TextStyle } from 'react-native';
import { colors } from './colors';

export const fontFamilies = {
  displayBold: 'Mulish_700Bold',
  displaySemiBold: 'Mulish_600SemiBold',
  bodyRegular: 'InstrumentSans_400Regular',
  bodyMedium: 'InstrumentSans_500Medium',
  bodySemiBold: 'InstrumentSans_600SemiBold',
  bodyBold: 'InstrumentSans_700Bold',
} as const;

export const typography = {
  headlineLg: {
    fontFamily: fontFamilies.displayBold,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.25,
    color: colors.warmCharcoal,
  },
  headlineMd: {
    fontFamily: fontFamilies.displayBold,
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.2,
    color: colors.warmCharcoal,
  },
  titleLg: {
    fontFamily: fontFamilies.displayBold,
    fontSize: 20,
    lineHeight: 28,
    color: colors.warmCharcoal,
  },
  titleMd: {
    fontFamily: fontFamilies.bodySemiBold,
    fontSize: 16,
    lineHeight: 24,
    color: colors.warmCharcoal,
  },
  bodyLg: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: 16,
    lineHeight: 24,
    color: colors.warmCharcoal,
  },
  bodyMd: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.warmTaupe,
  },
  labelLg: {
    fontFamily: fontFamilies.bodySemiBold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.1,
    color: colors.warmCharcoal,
  },
  labelMd: {
    fontFamily: fontFamilies.bodySemiBold,
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.1,
    color: colors.warmCharcoal,
  },
  labelSm: {
    fontFamily: fontFamilies.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
    color: colors.warmTaupe,
  },
} as const satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;

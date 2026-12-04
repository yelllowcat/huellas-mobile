import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, radius } from '@/theme';

interface HuellasLogoProps {
  size?: 'md' | 'lg';
}

export function HuellasLogo({ size = 'md' }: HuellasLogoProps) {
  const containerSize = size === 'lg' ? 88 : 64;
  const iconSize = size === 'lg' ? 46 : 34;

  return (
    <View
      style={[
        styles.badge,
        {
          width: containerSize,
          height: containerSize,
          borderRadius: radius.xl,
        },
      ]}
    >
      <Svg width={iconSize} height={iconSize} viewBox="0 0 36 36" fill="none">
        <Path
          d="M5.5 16.5L18 6.5L30.5 16.5"
          stroke={colors.terracotta}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M8.5 14.5V27.5C8.5 28.6046 9.39543 29.5 10.5 29.5H25.5C26.6046 29.5 27.5 28.6046 27.5 27.5V14.5"
          stroke={colors.terracotta}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Path
          d="M15.2 24.5C15.2 22.9 16.45 21.7 18 21.7C19.55 21.7 20.8 22.9 20.8 24.5C20.8 25.4 20.05 26 19.15 26H16.85C15.95 26 15.2 25.4 15.2 24.5Z"
          stroke={colors.terracotta}
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <Circle cx="14.2" cy="19.6" r="1.15" fill={colors.terracotta} />
        <Circle cx="16.7" cy="18.1" r="1.15" fill={colors.terracotta} />
        <Circle cx="19.3" cy="18.1" r="1.15" fill={colors.terracotta} />
        <Circle cx="21.8" cy="19.6" r="1.15" fill={colors.terracotta} />
      </Svg>
    </View>
  );
}

export function ExplorarTabIcon({
  color,
  size = 24,
}: {
  color: string;
  size?: number;
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 36 36" fill="none">
      <Path
        d="M5.5 16.5L18 6.5L30.5 16.5"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M8.5 14.5V27.5C8.5 28.6046 9.39543 29.5 10.5 29.5H25.5C26.6046 29.5 27.5 28.6046 27.5 27.5V14.5"
        stroke={color}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx="18" cy="23.5" r="2.2" fill={color} />
      <Circle cx="14.5" cy="19.5" r="1.2" fill={color} />
      <Circle cx="18" cy="18" r="1.2" fill={color} />
      <Circle cx="21.5" cy="19.5" r="1.2" fill={color} />
    </Svg>
  );
}

export function PawWatermark({ size = 84 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Circle cx="20" cy="24" r="5" fill={colors.sandWatermark} />
      <Circle cx="32" cy="18" r="5.5" fill={colors.sandWatermark} />
      <Circle cx="44" cy="24" r="5" fill={colors.sandWatermark} />
      <Path
        d="M18 40C18 33 24 28 32 28C40 28 46 33 46 40C46 45 42 48 37 48H27C22 48 18 45 18 40Z"
        fill={colors.sandWatermark}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  badge: {
    backgroundColor: colors.terracottaSoft,
    borderWidth: 1,
    borderColor: colors.sandBorder,
    alignItems: 'center',
    justifyContent: 'center',
    borderCurve: 'continuous',
  },
});

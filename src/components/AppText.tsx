import React from 'react';
import { Text, TextProps } from 'react-native';
import { typography, TypographyVariant } from '@/theme';

interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  color?: string;
}

export function AppText({
  variant = 'bodyLg',
  color,
  style,
  ...props
}: AppTextProps) {
  return (
    <Text
      style={[typography[variant], color ? { color } : undefined, style]}
      {...props}
    />
  );
}

import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { colors, radius, spacing } from '@/theme';
import { AppText } from './AppText';

type ButtonVariant = 'primary' | 'secondary' | 'destructive';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: keyof typeof MaterialIcons.glyphMap;
  loading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  loadingLabel,
  disabled = false,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={loading && loadingLabel ? loadingLabel : title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'secondary' && styles.secondary,
        variant === 'destructive' && styles.destructive,
        isDisabled && variant === 'primary' && styles.primaryDisabled,
        isDisabled && variant !== 'primary' && styles.outlineDisabled,
        pressed && !isDisabled && variant === 'primary' && styles.primaryPressed,
        pressed && !isDisabled && variant !== 'primary' && styles.outlinePressed,
        style,
      ]}
    >
      {loading ? (
        <View style={styles.content}>
          <ActivityIndicator
            size="small"
            color={
              variant === 'primary'
                ? colors.onPrimary
                : variant === 'destructive'
                  ? colors.brickRed
                  : colors.warmCharcoal
            }
          />
          {loadingLabel ? (
            <AppText
              variant="labelLg"
              color={
                variant === 'primary'
                  ? colors.onPrimary
                  : variant === 'destructive'
                    ? colors.brickRed
                    : colors.warmCharcoal
              }
            >
              {loadingLabel}
            </AppText>
          ) : null}
        </View>
      ) : (
        <View style={styles.content}>
          {icon ? (
            <MaterialIcons
              name={icon}
              size={20}
              color={
                variant === 'primary'
                  ? colors.onPrimary
                  : variant === 'destructive'
                    ? colors.brickRed
                    : colors.warmCharcoal
              }
            />
          ) : null}
          <AppText
            variant="labelLg"
            color={
              variant === 'primary'
                ? colors.onPrimary
                : variant === 'destructive'
                  ? colors.brickRed
                  : colors.warmCharcoal
            }
          >
            {title}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  primary: {
    backgroundColor: colors.primaryDeep,
  },
  primaryPressed: {
    backgroundColor: colors.terracottaHover,
  },
  primaryDisabled: {
    backgroundColor: colors.terracottaDisabled,
  },
  secondary: {
    backgroundColor: colors.cardWhite,
    borderWidth: 1,
    borderColor: colors.sandBorder,
  },
  destructive: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.brickRed,
  },
  outlinePressed: {
    opacity: 0.75,
  },
  outlineDisabled: {
    opacity: 0.5,
  },
});

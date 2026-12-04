import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { colors, fontFamilies, radius, spacing } from '@/theme';
import { AppText } from './AppText';

interface TextFieldProps extends TextInputProps {
  label: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
  helperText?: string;
  error?: string;
  isPassword?: boolean;
  characterCount?: {
    current: number;
    max: number;
  };
}

export function TextField({
  label,
  icon,
  helperText,
  error,
  isPassword = false,
  characterCount,
  multiline,
  style,
  ...props
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword);

  const isNearOrOverLimit = Boolean(
    characterCount && characterCount.current >= characterCount.max,
  );

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <AppText variant="labelMd" color={colors.warmCharcoal}>
          {label}
        </AppText>
        {characterCount ? (
          <AppText
            variant="labelSm"
            color={
              error || isNearOrOverLimit ? colors.brickRed : colors.outline
            }
            style={styles.counterText}
          >
            {characterCount.current}/{characterCount.max}
          </AppText>
        ) : null}
      </View>

      <View
        style={[
          styles.inputWrapper,
          multiline && styles.multilineWrapper,
          focused && styles.focusedWrapper,
          Boolean(error) && styles.errorWrapper,
        ]}
      >
        {icon ? (
          <MaterialIcons
            name={icon}
            size={20}
            color={error ? colors.brickRed : colors.outline}
            style={styles.leadingIcon}
          />
        ) : null}
        <TextInput
          placeholderTextColor={colors.lightOutline}
          secureTextEntry={isPassword ? hidden : false}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.multilineInput, style]}
          {...props}
        />
        {isPassword ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              hidden ? 'Mostrar contraseña' : 'Ocultar contraseña'
            }
            hitSlop={10}
            onPress={() => setHidden((prev) => !prev)}
            style={styles.trailingButton}
          >
            <MaterialIcons
              name={hidden ? 'visibility' : 'visibility-off'}
              size={20}
              color={colors.outline}
            />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <View style={styles.feedbackRow} accessibilityRole="alert">
          <MaterialIcons name="error-outline" size={14} color={colors.brickRed} />
          <AppText
            variant="labelSm"
            color={colors.brickRed}
            style={styles.feedbackText}
          >
            {error}
          </AppText>
        </View>
      ) : helperText ? (
        <AppText variant="labelSm" color={colors.warmTaupe}>
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  counterText: {
    fontVariant: ['tabular-nums'],
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    backgroundColor: colors.cardWhite,
    borderWidth: 1,
    borderColor: colors.sandBorder,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.base,
    gap: spacing.sm,
  },
  multilineWrapper: {
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
    minHeight: 108,
  },
  focusedWrapper: {
    borderColor: colors.terracotta,
    borderWidth: 1.5,
  },
  errorWrapper: {
    borderColor: colors.brickRed,
    borderWidth: 1.5,
  },
  leadingIcon: {
    marginRight: 2,
  },
  input: {
    flex: 1,
    fontFamily: fontFamilies.bodyRegular,
    fontSize: 16,
    color: colors.warmCharcoal,
    paddingVertical: spacing.md,
  },
  multilineInput: {
    paddingVertical: 0,
    minHeight: 84,
    textAlignVertical: 'top',
  },
  trailingButton: {
    paddingLeft: spacing.xs,
  },
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  feedbackText: {
    flex: 1,
  },
});

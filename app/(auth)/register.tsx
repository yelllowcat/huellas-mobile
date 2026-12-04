import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { KeyboardAwareScrollView } from '@/components/KeyboardAwareScrollView';
import { TextField } from '@/components/TextField';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/services/api';
import { colors, radius, shadows, spacing } from '@/theme';
import {
  FORM_LIMITS,
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
} from '@/utils/validation';

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    phone?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validateAll = () => {
    const errors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      phone: validatePhone(phone),
      password: validatePassword(password, true),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
    };
    setFieldErrors(errors);
    return !Boolean(
      errors.fullName ||
        errors.email ||
        errors.phone ||
        errors.password ||
        errors.confirmPassword,
    );
  };

  const handleSubmit = async () => {
    setFormError(null);
    if (!validateAll()) {
      return;
    }

    setSubmitting(true);
    try {
      await signUp({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });
      router.replace('/(tabs)');
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError('No se pudo crear tu cuenta. Intenta nuevamente.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver"
          hitSlop={10}
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && styles.backButtonPressed,
          ]}
        >
          <MaterialIcons
            name="arrow-back"
            size={22}
            color={colors.warmCharcoal}
          />
        </Pressable>
        <AppText variant="titleLg">Crear cuenta</AppText>
      </View>

      <KeyboardAwareScrollView contentContainerStyle={styles.scrollContent}>
          <AppText variant="bodyMd" color={colors.warmTaupe} style={styles.lead}>
            Regístrate para reportar o adoptar mascotas en tu comunidad
          </AppText>

          <View style={styles.card}>
            <TextField
              label="Nombre completo"
              icon="person-outline"
              placeholder="Ej. Camila Vega"
              autoCapitalize="words"
              autoComplete="name"
              characterCount={{
                current: fullName.length,
                max: FORM_LIMITS.FULL_NAME_MAX,
              }}
              value={fullName}
              onChangeText={(value) => {
                setFullName(value);
                setFormError(null);
                if (
                  fieldErrors.fullName ||
                  value.trim().length > FORM_LIMITS.FULL_NAME_MAX
                ) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    fullName: validateFullName(value),
                  }));
                }
              }}
              onBlur={() =>
                setFieldErrors((prev) => ({
                  ...prev,
                  fullName: validateFullName(fullName),
                }))
              }
              error={fieldErrors.fullName}
            />

            <TextField
              label="Correo electrónico"
              icon="mail-outline"
              placeholder="tu@correo.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setFormError(null);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    email: validateEmail(value),
                  }));
                }
              }}
              onBlur={() =>
                setFieldErrors((prev) => ({
                  ...prev,
                  email: validateEmail(email),
                }))
              }
              error={fieldErrors.email}
            />

            <TextField
              label="Teléfono de contacto"
              icon="call"
              placeholder="+52 55 1234 5678"
              keyboardType="phone-pad"
              autoComplete="tel"
              helperText="Visible solo para coordinar rescates o adopciones (10 a 15 dígitos)"
              value={phone}
              onChangeText={(value) => {
                setPhone(value);
                setFormError(null);
                const digits = value.replace(/\D/g, '');
                if (
                  fieldErrors.phone ||
                  digits.length > FORM_LIMITS.PHONE_MAX_DIGITS
                ) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    phone: validatePhone(value),
                  }));
                }
              }}
              onBlur={() =>
                setFieldErrors((prev) => ({
                  ...prev,
                  phone: validatePhone(phone),
                }))
              }
              error={fieldErrors.phone}
            />

            <TextField
              label="Contraseña"
              icon="lock-outline"
              placeholder="Mínimo 8 caracteres"
              isPassword
              autoCapitalize="none"
              autoComplete="new-password"
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setFormError(null);
                setFieldErrors((prev) => ({
                  ...prev,
                  password:
                    prev.password || value.length > FORM_LIMITS.PASSWORD_MAX
                      ? validatePassword(value, true)
                      : prev.password,
                  confirmPassword:
                    prev.confirmPassword || confirmPassword.length > 0
                      ? validateConfirmPassword(value, confirmPassword)
                      : prev.confirmPassword,
                }));
              }}
              onBlur={() =>
                setFieldErrors((prev) => ({
                  ...prev,
                  password: validatePassword(password, true),
                }))
              }
              error={fieldErrors.password}
            />

            <TextField
              label="Confirmar contraseña"
              icon="check-circle-outline"
              placeholder="Repite tu contraseña"
              isPassword
              autoCapitalize="none"
              autoComplete="new-password"
              value={confirmPassword}
              onChangeText={(value) => {
                setConfirmPassword(value);
                setFormError(null);
                if (fieldErrors.confirmPassword || value.length > 0) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    confirmPassword: validateConfirmPassword(password, value),
                  }));
                }
              }}
              onBlur={() =>
                setFieldErrors((prev) => ({
                  ...prev,
                  confirmPassword: validateConfirmPassword(
                    password,
                    confirmPassword,
                  ),
                }))
              }
              error={fieldErrors.confirmPassword}
            />

            {formError ? (
              <View style={styles.errorBanner} accessibilityRole="alert">
                <MaterialIcons name="error" size={18} color={colors.brickRed} />
                <AppText
                  variant="bodyMd"
                  color={colors.brickRed}
                  style={styles.errorBannerText}
                >
                  {formError}
                </AppText>
              </View>
            ) : null}

            <Button
              title="Registrarme"
              onPress={handleSubmit}
              loading={submitting}
              loadingLabel="Creando cuenta..."
              style={styles.submitButton}
            />
          </View>

          <View style={styles.footer}>
            <AppText variant="bodyMd" color={colors.warmTaupe}>
              ¿Ya tienes cuenta?{' '}
            </AppText>
            <Pressable hitSlop={8} onPress={() => router.back()}>
              <AppText variant="labelLg" color={colors.primaryDeep}>
                Inicia sesión
              </AppText>
            </Pressable>
          </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.softCream,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    backgroundColor: colors.surfaceVariant,
  },
  scrollContent: {
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  lead: {
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.cardWhite,
    borderWidth: 1,
    borderColor: colors.sandBorder,
    borderRadius: radius.xl,
    borderCurve: 'continuous',
    padding: spacing.xl,
    gap: spacing.base,
    boxShadow: shadows.card,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.errorBg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
  },
  errorBannerText: {
    flex: 1,
  },
  submitButton: {
    marginTop: spacing.xs,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.xl,
  },
});

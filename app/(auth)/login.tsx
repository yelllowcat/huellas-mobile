import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Link, router } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { HuellasLogo } from '@/components/HuellasLogo';
import { TextField } from '@/components/TextField';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/services/api';
import { colors, radius, shadows, spacing } from '@/theme';
import {
  FORM_LIMITS,
  validateEmail,
  validatePassword,
} from '@/utils/validation';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validateAll = () => {
    const errors = {
      email: validateEmail(email),
      password: validatePassword(password, false),
    };
    setFieldErrors(errors);
    const hasErrors = Boolean(errors.email || errors.password);
    if (hasErrors) {
      setFormError('Revisa los campos marcados antes de iniciar sesión.');
    }
    return !hasErrors;
  };

  const handleSubmit = async () => {
    setFormError(null);
    if (!validateAll()) {
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      router.replace('/(tabs)');
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError('Verifica tus credenciales e intenta de nuevo.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.hero}>
            <HuellasLogo size="md" />
            <AppText variant="headlineMd" style={styles.heading}>
              Bienvenido a Huellas
            </AppText>
            <AppText
              variant="bodyMd"
              color={colors.warmTaupe}
              style={styles.subtitle}
            >
              Ayuda a reunir mascotas con su hogar
            </AppText>
          </View>

          <View style={styles.card}>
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
              label="Contraseña"
              icon="lock-outline"
              placeholder="Tu contraseña"
              isPassword
              autoCapitalize="none"
              autoComplete="password"
              maxLength={FORM_LIMITS.PASSWORD_MAX}
              value={password}
              onChangeText={(value) => {
                setPassword(value);
                setFormError(null);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    password: validatePassword(value, false),
                  }));
                }
              }}
              onBlur={() =>
                setFieldErrors((prev) => ({
                  ...prev,
                  password: validatePassword(password, false),
                }))
              }
              error={fieldErrors.password}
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
              title="Iniciar sesión"
              onPress={handleSubmit}
              loading={submitting}
              loadingLabel="Iniciando sesión..."
              style={styles.submitButton}
            />
          </View>

          <View style={styles.footer}>
            <AppText variant="bodyMd" color={colors.warmTaupe}>
              ¿No tienes cuenta?{' '}
            </AppText>
            <Link href="/(auth)/register" asChild>
              <Pressable hitSlop={8}>
                <AppText variant="labelLg" color={colors.primaryDeep}>
                  Regístrate aquí
                </AppText>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  heading: {
    marginTop: spacing.base,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.xs,
    textAlign: 'center',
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

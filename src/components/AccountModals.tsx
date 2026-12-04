import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { AppText } from '@/components/AppText';
import { KeyboardAwareScrollView } from '@/components/KeyboardAwareScrollView';
import { TextField } from '@/components/TextField';
import { ApiError } from '@/services/api';
import { colors, radius, spacing } from '@/theme';
import {
  FORM_LIMITS,
  validateFullName,
  validatePassword,
} from '@/utils/validation';

interface ChangeNameModalProps {
  visible: boolean;
  currentName: string;
  onClose: () => void;
  onSubmit: (nextName: string) => Promise<void>;
}

export function ChangeNameModal({
  visible,
  currentName,
  onClose,
  onSubmit,
}: ChangeNameModalProps) {
  const [fullName, setFullName] = useState(currentName);
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setFullName(currentName);
      setNameError(undefined);
      setSaving(false);
    }
  }, [visible, currentName]);

  const handleSave = async () => {
    const validationError = validateFullName(fullName);
    if (validationError) {
      setNameError(validationError);
      return;
    }

    const trimmed = fullName.trim();
    if (trimmed === currentName.trim()) {
      onClose();
      return;
    }

    setSaving(true);
    setNameError(undefined);
    try {
      await onSubmit(trimmed);
      onClose();
    } catch (error) {
      setNameError(
        error instanceof ApiError
          ? error.message
          : 'No se pudo actualizar tu nombre. Intenta nuevamente.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (!saving) {
          onClose();
        }
      }}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar modal"
          disabled={saving}
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />

        <KeyboardAwareScrollView
          style={styles.modalScroll}
          contentContainerStyle={styles.modalScrollContent}
        >
          <View accessibilityViewIsModal style={styles.card}>
            <View style={styles.iconBadge}>
              <MaterialIcons name="edit" size={22} color={colors.primaryDeep} />
            </View>

            <View style={styles.headerText}>
              <AppText variant="titleLg" style={styles.centeredText}>
                Cambiar nombre
              </AppText>
              <AppText
                variant="bodyMd"
                color={colors.warmTaupe}
                style={styles.centeredText}
              >
                Este nombre se mostrará como autor en tus publicaciones.
              </AppText>
            </View>

            <TextField
              label="Nombre completo"
              icon="person-outline"
              placeholder="Ej. Carlos Mendoza"
              autoCapitalize="words"
              editable={!saving}
              characterCount={{
                current: fullName.length,
                max: FORM_LIMITS.FULL_NAME_MAX,
              }}
              value={fullName}
              onChangeText={(value) => {
                setFullName(value);
                if (
                  nameError ||
                  value.trim().length > FORM_LIMITS.FULL_NAME_MAX
                ) {
                  setNameError(validateFullName(value));
                }
              }}
              onBlur={() => setNameError(validateFullName(fullName))}
              error={nameError}
            />

            <View style={styles.actionsRow}>
              <Pressable
                disabled={saving}
                accessibilityRole="button"
                onPress={onClose}
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.cancelButton,
                  pressed && !saving && styles.cancelButtonPressed,
                  saving && styles.disabledButton,
                ]}
              >
                <AppText variant="labelMd" color={colors.warmCharcoal}>
                  Cancelar
                </AppText>
              </Pressable>

              <Pressable
                disabled={saving}
                accessibilityRole="button"
                onPress={() => void handleSave()}
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.primaryButton,
                  pressed && !saving && styles.primaryButtonPressed,
                  saving && styles.disabledButton,
                ]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={colors.onPrimary} />
                ) : (
                  <AppText variant="labelMd" color={colors.onPrimary}>
                    Guardar
                  </AppText>
                )}
              </Pressable>
            </View>
          </View>
        </KeyboardAwareScrollView>
      </View>
    </Modal>
  );
}

interface ChangePasswordModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<void>;
}

export function ChangePasswordModal({
  visible,
  onClose,
  onSubmit,
}: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    current?: string;
    next?: string;
    confirm?: string;
  }>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setErrors({});
      setServerError(null);
      setSaving(false);
    }
  }, [visible]);

  const validateConfirm = (value: string, target: string) => {
    if (!value) {
      return 'Confirma tu nueva contraseña.';
    }
    if (value !== target) {
      return 'Las contraseñas no coinciden.';
    }
    return undefined;
  };

  const handleSave = async () => {
    setServerError(null);

    const currentErr = validatePassword(currentPassword, false);
    let nextErr = validatePassword(newPassword, true);
    if (!nextErr && currentPassword && newPassword === currentPassword) {
      nextErr = 'La nueva contraseña debe ser diferente a la actual.';
    }
    const confirmErr = validateConfirm(confirmPassword, newPassword);

    setErrors({
      current: currentErr,
      next: nextErr,
      confirm: confirmErr,
    });

    if (currentErr || nextErr || confirmErr) {
      return;
    }

    setSaving(true);
    try {
      await onSubmit({
        currentPassword,
        newPassword,
      });
      onClose();
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'No se pudo actualizar tu contraseña. Intenta nuevamente.';
      if (message.toLowerCase().includes('actual')) {
        setErrors((prev) => ({ ...prev, current: message }));
      } else {
        setServerError(message);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (!saving) {
          onClose();
        }
      }}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar modal"
          disabled={saving}
          style={StyleSheet.absoluteFill}
          onPress={onClose}
        />

        <KeyboardAwareScrollView
          style={styles.modalScroll}
          contentContainerStyle={styles.modalScrollContent}
        >
          <View accessibilityViewIsModal style={styles.card}>
            <View style={styles.iconBadge}>
              <MaterialIcons name="lock" size={22} color={colors.primaryDeep} />
            </View>

            <View style={styles.headerText}>
              <AppText variant="titleLg" style={styles.centeredText}>
                Cambiar contraseña
              </AppText>
              <AppText
                variant="bodyMd"
                color={colors.warmTaupe}
                style={styles.centeredText}
              >
                Ingresa tu contraseña actual y elige una nueva de al menos 8
                caracteres.
              </AppText>
            </View>

            <View style={styles.fieldsStack}>
              <TextField
                label="Contraseña actual"
                icon="lock-outline"
                placeholder="Tu contraseña actual"
                isPassword
                autoCapitalize="none"
                editable={!saving}
                value={currentPassword}
                onChangeText={(value) => {
                  setCurrentPassword(value);
                  setServerError(null);
                  if (errors.current) {
                    setErrors((prev) => ({
                      ...prev,
                      current: validatePassword(value, false),
                    }));
                  }
                }}
                error={errors.current}
              />

              <TextField
                label="Nueva contraseña"
                icon="vpn-key"
                placeholder="Mínimo 8 caracteres"
                isPassword
                autoCapitalize="none"
                editable={!saving}
                value={newPassword}
                onChangeText={(value) => {
                  setNewPassword(value);
                  setServerError(null);
                  if (
                    errors.next ||
                    value.length > FORM_LIMITS.PASSWORD_MAX
                  ) {
                    setErrors((prev) => ({
                      ...prev,
                      next: validatePassword(value, true),
                    }));
                  }
                  if (errors.confirm && confirmPassword) {
                    setErrors((prev) => ({
                      ...prev,
                      confirm: validateConfirm(confirmPassword, value),
                    }));
                  }
                }}
                error={errors.next}
              />

              <TextField
                label="Confirmar nueva contraseña"
                icon="check-circle-outline"
                placeholder="Repite tu nueva contraseña"
                isPassword
                autoCapitalize="none"
                editable={!saving}
                value={confirmPassword}
                onChangeText={(value) => {
                  setConfirmPassword(value);
                  setServerError(null);
                  if (errors.confirm) {
                    setErrors((prev) => ({
                      ...prev,
                      confirm: validateConfirm(value, newPassword),
                    }));
                  }
                }}
                error={errors.confirm}
              />
            </View>

            {serverError ? (
              <View style={styles.errorBanner} accessibilityRole="alert">
                <MaterialIcons name="error" size={18} color={colors.brickRed} />
                <AppText
                  variant="bodyMd"
                  color={colors.brickRed}
                  style={styles.errorBannerText}
                >
                  {serverError}
                </AppText>
              </View>
            ) : null}

            <View style={styles.actionsRow}>
              <Pressable
                disabled={saving}
                accessibilityRole="button"
                onPress={onClose}
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.cancelButton,
                  pressed && !saving && styles.cancelButtonPressed,
                  saving && styles.disabledButton,
                ]}
              >
                <AppText variant="labelMd" color={colors.warmCharcoal}>
                  Cancelar
                </AppText>
              </Pressable>

              <Pressable
                disabled={saving}
                accessibilityRole="button"
                onPress={() => void handleSave()}
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.primaryButton,
                  pressed && !saving && styles.primaryButtonPressed,
                  saving && styles.disabledButton,
                ]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={colors.onPrimary} />
                ) : (
                  <AppText variant="labelMd" color={colors.onPrimary}>
                    Actualizar
                  </AppText>
                )}
              </Pressable>
            </View>
          </View>
        </KeyboardAwareScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(43, 38, 35, 0.52)',
  },
  modalScroll: {
    flex: 1,
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.softCream,
    borderRadius: radius.xl,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: colors.sandBorder,
    padding: spacing.xl,
    gap: spacing.lg,
    elevation: 8,
    shadowColor: colors.warmCharcoal,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
  },
  iconBadge: {
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.terracottaSoft,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  headerText: {
    gap: spacing.xs,
  },
  centeredText: {
    textAlign: 'center',
  },
  fieldsStack: {
    gap: spacing.md,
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
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  actionButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
  },
  cancelButton: {
    backgroundColor: colors.cardWhite,
    borderWidth: 1,
    borderColor: colors.sandBorder,
  },
  cancelButtonPressed: {
    backgroundColor: colors.warmSand,
  },
  primaryButton: {
    backgroundColor: colors.primaryDeep,
  },
  primaryButtonPressed: {
    opacity: 0.86,
  },
  disabledButton: {
    opacity: 0.6,
  },
});

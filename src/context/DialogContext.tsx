import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { colors, radius, spacing } from '@/theme';

export interface DialogOptions {
  title: string;
  message: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
  tone?: 'default' | 'destructive';
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void | Promise<void>;
}

interface DialogContextValue {
  showDialog: (options: DialogOptions) => void;
  hideDialog: () => void;
}

const DialogContext = createContext<DialogContextValue | undefined>(undefined);

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [dialog, setDialog] = useState<DialogOptions | null>(null);

  const showDialog = useCallback((options: DialogOptions) => {
    setDialog(options);
  }, []);

  const hideDialog = useCallback(() => {
    setDialog(null);
  }, []);

  const handleConfirm = useCallback(() => {
    const callback = dialog?.onConfirm;
    setDialog(null);
    if (callback) {
      void callback();
    }
  }, [dialog]);

  const value = useMemo(
    () => ({ showDialog, hideDialog }),
    [showDialog, hideDialog],
  );

  const isDestructive = dialog?.tone === 'destructive';
  const hasCancel = Boolean(dialog?.cancelLabel);

  return (
    <DialogContext.Provider value={value}>
      {children}

      <Modal
        visible={Boolean(dialog)}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={hideDialog}
      >
        <View style={styles.overlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar alerta"
            style={StyleSheet.absoluteFill}
            onPress={hideDialog}
          />

          {dialog ? (
            <View
              accessibilityViewIsModal
              style={styles.card}
            >
              {dialog.icon ? (
                <View
                  style={[
                    styles.iconBadge,
                    isDestructive
                      ? styles.iconBadgeDestructive
                      : styles.iconBadgeDefault,
                  ]}
                >
                  <MaterialIcons
                    name={dialog.icon}
                    size={24}
                    color={
                      isDestructive ? colors.brickRed : colors.primaryDeep
                    }
                  />
                </View>
              ) : null}

              <View style={styles.textBlock}>
                <AppText variant="titleLg" style={styles.title}>
                  {dialog.title}
                </AppText>
                <AppText
                  variant="bodyMd"
                  color={colors.warmTaupe}
                  style={styles.message}
                >
                  {dialog.message}
                </AppText>
              </View>

              <View
                style={[
                  styles.actionsRow,
                  !hasCancel && styles.actionsRowSingle,
                ]}
              >
                {hasCancel ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={dialog.cancelLabel}
                    onPress={hideDialog}
                    style={({ pressed }) => [
                      styles.actionButton,
                      styles.cancelButton,
                      pressed && styles.cancelButtonPressed,
                    ]}
                  >
                    <AppText variant="labelMd" color={colors.warmCharcoal}>
                      {dialog.cancelLabel}
                    </AppText>
                  </Pressable>
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={dialog.confirmLabel ?? 'Entendido'}
                  onPress={handleConfirm}
                  style={({ pressed }) => [
                    styles.actionButton,
                    isDestructive
                      ? styles.destructiveButton
                      : styles.primaryButton,
                    pressed && styles.confirmButtonPressed,
                  ]}
                >
                  <AppText variant="labelMd" color={colors.onPrimary}>
                    {dialog.confirmLabel ?? 'Entendido'}
                  </AppText>
                </Pressable>
              </View>
            </View>
          ) : null}
        </View>
      </Modal>
    </DialogContext.Provider>
  );
}

export function useDialog(): DialogContextValue {
  const context = useContext(DialogContext);
  if (!context) {
    throw new Error('useDialog debe utilizarse dentro de DialogProvider');
  }
  return context;
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(43, 38, 35, 0.52)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  card: {
    width: '100%',
    maxWidth: 348,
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
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  iconBadgeDefault: {
    backgroundColor: colors.terracottaSoft,
  },
  iconBadgeDestructive: {
    backgroundColor: colors.errorBg,
  },
  textBlock: {
    gap: spacing.sm,
    alignItems: 'center',
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    lineHeight: 21,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  actionsRowSingle: {
    justifyContent: 'center',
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
  destructiveButton: {
    backgroundColor: colors.brickRed,
  },
  confirmButtonPressed: {
    opacity: 0.86,
  },
});

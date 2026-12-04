import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChangeNameModal,
  ChangePasswordModal,
} from '@/components/AccountModals';
import { AppText } from '@/components/AppText';
import { PetCard } from '@/components/PetCard';
import { useAuth } from '@/context/AuthContext';
import { useDialog } from '@/context/DialogContext';
import { ApiError, authApi, petsApi } from '@/services/api';
import { colors, radius, spacing } from '@/theme';
import { Pet } from '@/types/models';

export default function ProfileScreen() {
  const { user, signOut, updateUserName, deleteAccount } = useAuth();
  const { showDialog } = useDialog();
  const [myPets, setMyPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [nameModalVisible, setNameModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadMyPets = useCallback(async (mode: 'initial' | 'refresh' = 'initial') => {
    if (mode === 'refresh') {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMessage(null);

    try {
      const data = await petsApi.listMine();
      setMyPets(data);
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'No se pudieron cargar tus publicaciones.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadMyPets(myPets.length > 0 ? 'refresh' : 'initial');
    }, [loadMyPets]),
  );

  const handleLogout = () => {
    showDialog({
      title: 'Cerrar sesión',
      message: '¿Seguro que deseas salir de tu cuenta en Huellas?',
      icon: 'logout',
      tone: 'destructive',
      cancelLabel: 'Cancelar',
      confirmLabel: 'Cerrar sesión',
      onConfirm: async () => {
        await signOut();
        router.replace('/(auth)/login');
      },
    });
  };

  const handleDeletePet = (pet: Pet) => {
    showDialog({
      title: 'Dar de baja publicación',
      message: `¿Deseas eliminar la publicación de "${pet.name}"? Esta acción no se puede deshacer.`,
      icon: 'delete-outline',
      tone: 'destructive',
      cancelLabel: 'Cancelar',
      confirmLabel: 'Eliminar',
      onConfirm: async () => {
        setDeletingId(pet.id);
        try {
          await petsApi.remove(pet.id);
          setMyPets((prev) => prev.filter((item) => item.id !== pet.id));
        } catch (error) {
          showDialog({
            title: 'No se pudo eliminar',
            message:
              error instanceof ApiError
                ? error.message
                : 'No se pudo eliminar la publicación.',
            icon: 'error-outline',
            tone: 'destructive',
            confirmLabel: 'Entendido',
          });
        } finally {
          setDeletingId(null);
        }
      },
    });
  };

  const handleUpdateName = async (nextName: string) => {
    await updateUserName(nextName);
    showDialog({
      title: 'Nombre actualizado',
      message: 'Tu nombre de perfil se guardó correctamente.',
      icon: 'check-circle-outline',
      confirmLabel: 'Entendido',
    });
  };

  const handleChangePassword = async (payload: {
    currentPassword: string;
    newPassword: string;
  }) => {
    await authApi.changePassword(payload);
    showDialog({
      title: 'Contraseña actualizada',
      message: 'Tu contraseña se cambió correctamente.',
      icon: 'check-circle-outline',
      confirmLabel: 'Entendido',
    });
  };

  const handleDeleteAccount = () => {
    if (deletingAccount) {
      return;
    }

    showDialog({
      title: 'Borrar cuenta',
      message:
        'Se eliminará permanentemente tu cuenta y todas tus publicaciones de mascotas. Esta acción no se puede deshacer.',
      icon: 'delete-forever',
      tone: 'destructive',
      cancelLabel: 'Cancelar',
      confirmLabel: 'Borrar cuenta',
      onConfirm: async () => {
        setDeletingAccount(true);
        try {
          await deleteAccount();
          router.replace('/(auth)/login');
        } catch (error) {
          setDeletingAccount(false);
          showDialog({
            title: 'No se pudo borrar la cuenta',
            message:
              error instanceof ApiError
                ? error.message
                : 'Ocurrió un error al intentar eliminar tu cuenta.',
            icon: 'error-outline',
            tone: 'destructive',
            confirmLabel: 'Entendido',
          });
        }
      },
    });
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <AppText variant="titleLg">Mi Perfil</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar sesión"
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            pressed && styles.logoutButtonPressed,
          ]}
        >
          <MaterialIcons name="logout" size={16} color={colors.brickRed} />
          <AppText variant="labelSm" color={colors.brickRed}>
            Cerrar sesión
          </AppText>
        </Pressable>
      </View>

      <FlatList
        data={myPets}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void loadMyPets('refresh')}
            colors={[colors.terracotta]}
            tintColor={colors.terracotta}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerSection}>
            <View style={styles.profileCard}>
              <View style={styles.avatar}>
                <MaterialIcons
                  name="person"
                  size={28}
                  color={colors.onPrimary}
                />
              </View>
              <View style={styles.profileInfo}>
                <AppText variant="titleMd">{user?.fullName || 'Usuario'}</AppText>
                <AppText variant="bodyMd" color={colors.warmTaupe} numberOfLines={1}>
                  {user?.email}
                </AppText>
                <AppText variant="bodyMd" color={colors.warmTaupe} style={styles.phoneText}>
                  {user?.phone}
                </AppText>
              </View>
            </View>

            <View style={styles.sectionHeader}>
              <AppText variant="titleMd">
                Mis publicaciones ({myPets.length})
              </AppText>
            </View>

            {errorMessage ? (
              <View style={styles.errorBanner}>
                <MaterialIcons name="cloud-off" size={18} color={colors.brickRed} />
                <AppText
                  variant="bodyMd"
                  color={colors.errorText}
                  style={styles.errorText}
                >
                  {errorMessage}
                </AppText>
              </View>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <PetCard
            pet={item}
            onPress={() => router.push(`/pet/${item.id}`)}
            onDeletePress={() => handleDeletePet(item)}
            deleting={deletingId === item.id}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          loading ? (
            <View style={styles.loadingState}>
              <ActivityIndicator size="small" color={colors.terracotta} />
            </View>
          ) : (
            <View style={styles.emptyBox}>
              <AppText variant="bodyMd" color={colors.warmTaupe} style={styles.emptyText}>
                Todavía no has publicado ninguna mascota. Toca la pestaña
                Publicar para crear tu primer reporte.
              </AppText>
            </View>
          )
        }
        ListFooterComponent={
          <View style={styles.settingsSection}>
            <AppText variant="titleMd">Configuración de cuenta</AppText>

            <View style={styles.settingsList}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cambiar nombre"
                onPress={() => setNameModalVisible(true)}
                style={({ pressed }) => [
                  styles.settingRow,
                  pressed && styles.settingRowPressed,
                ]}
              >
                <View style={styles.settingRowLeft}>
                  <MaterialIcons
                    name="edit"
                    size={20}
                    color={colors.primaryDeep}
                  />
                  <AppText variant="labelMd" color={colors.warmCharcoal}>
                    Cambiar nombre
                  </AppText>
                </View>
                <MaterialIcons
                  name="chevron-right"
                  size={20}
                  color={colors.warmTaupe}
                />
              </Pressable>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cambiar contraseña"
                onPress={() => setPasswordModalVisible(true)}
                style={({ pressed }) => [
                  styles.settingRow,
                  pressed && styles.settingRowPressed,
                ]}
              >
                <View style={styles.settingRowLeft}>
                  <MaterialIcons
                    name="lock"
                    size={20}
                    color={colors.primaryDeep}
                  />
                  <AppText variant="labelMd" color={colors.warmCharcoal}>
                    Cambiar contraseña
                  </AppText>
                </View>
                <MaterialIcons
                  name="chevron-right"
                  size={20}
                  color={colors.warmTaupe}
                />
              </Pressable>

              <Pressable
                disabled={deletingAccount}
                accessibilityRole="button"
                accessibilityLabel="Borrar cuenta"
                onPress={handleDeleteAccount}
                style={({ pressed }) => [
                  styles.deleteAccountButton,
                  pressed && !deletingAccount && styles.deleteAccountPressed,
                  deletingAccount && styles.deleteAccountDisabled,
                ]}
              >
                {deletingAccount ? (
                  <ActivityIndicator size="small" color={colors.brickRed} />
                ) : (
                  <MaterialIcons
                    name="delete-forever"
                    size={18}
                    color={colors.brickRed}
                  />
                )}
                <AppText variant="labelMd" color={colors.brickRed}>
                  {deletingAccount ? 'Borrando cuenta...' : 'Borrar cuenta'}
                </AppText>
              </Pressable>
            </View>
          </View>
        }
      />

      <ChangeNameModal
        visible={nameModalVisible}
        currentName={user?.fullName ?? ''}
        onClose={() => setNameModalVisible(false)}
        onSubmit={handleUpdateName}
      />

      <ChangePasswordModal
        visible={passwordModalVisible}
        onClose={() => setPasswordModalVisible(false)}
        onSubmit={handleChangePassword}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.softCream,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.sandBorder,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.brickRed,
  },
  logoutButtonPressed: {
    backgroundColor: colors.errorBg,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  headerSection: {
    gap: spacing.xl,
    marginBottom: spacing.md,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    backgroundColor: colors.warmSand,
    borderWidth: 1,
    borderColor: colors.sandBorder,
    borderRadius: radius.xl,
    borderCurve: 'continuous',
    padding: spacing.base,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.primaryDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneText: {
    fontVariant: ['tabular-nums'],
  },
  profileInfo: {
    flex: 1,
    gap: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.errorBg,
    padding: spacing.md,
    borderRadius: radius.md,
  },
  errorText: {
    flex: 1,
  },
  separator: {
    height: spacing.md,
  },
  loadingState: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  emptyBox: {
    backgroundColor: colors.cardWhite,
    borderWidth: 1,
    borderColor: colors.sandBorder,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
  },
  settingsSection: {
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  settingsList: {
    gap: 10,
  },
  settingRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    backgroundColor: colors.cardWhite,
    borderWidth: 1,
    borderColor: colors.sandBorder,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
  },
  settingRowPressed: {
    backgroundColor: colors.warmSand,
  },
  settingRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  deleteAccountButton: {
    marginTop: 6,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.brickRed,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
  },
  deleteAccountPressed: {
    backgroundColor: colors.errorBg,
  },
  deleteAccountDisabled: {
    opacity: 0.6,
  },
});

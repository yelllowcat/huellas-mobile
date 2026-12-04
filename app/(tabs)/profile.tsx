import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { PetCard } from '@/components/PetCard';
import { useAuth } from '@/context/AuthContext';
import { ApiError, petsApi } from '@/services/api';
import { colors, radius, spacing } from '@/theme';
import { Pet } from '@/types/models';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [myPets, setMyPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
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
    Alert.alert(
      'Cerrar sesión',
      '¿Seguro que deseas salir de tu cuenta en Huellas?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar sesión',
          style: 'destructive',
          onPress: async () => {
            await signOut();
            router.replace('/(auth)/login');
          },
        },
      ],
    );
  };

  const handleDeletePet = (pet: Pet) => {
    Alert.alert(
      'Dar de baja publicación',
      `¿Deseas eliminar la publicación de "${pet.name}"? Esta acción no se puede deshacer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            setDeletingId(pet.id);
            try {
              await petsApi.remove(pet.id);
              setMyPets((prev) => prev.filter((item) => item.id !== pet.id));
            } catch (error) {
              Alert.alert(
                'Error',
                error instanceof ApiError
                  ? error.message
                  : 'No se pudo eliminar la publicación.',
              );
            } finally {
              setDeletingId(null);
            }
          },
        },
      ],
    );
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
});

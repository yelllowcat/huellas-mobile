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
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { PetCard } from '@/components/PetCard';
import { ApiError, petsApi } from '@/services/api';
import { colors, radius, shadows, spacing } from '@/theme';
import { Pet, PetType } from '@/types/models';

type FilterValue = 'ALL' | PetType;

const FILTERS: { label: string; value: FilterValue }[] = [
  { label: 'Todos', value: 'ALL' },
  { label: 'Perdido', value: 'LOST' },
  { label: 'Adopción', value: 'ADOPTION' },
];

export default function FeedScreen() {
  const [filter, setFilter] = useState<FilterValue>('ALL');
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPets = useCallback(
    async (selectedFilter: FilterValue, mode: 'initial' | 'refresh' = 'initial') => {
      if (mode === 'refresh') {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrorMessage(null);

      try {
        const data = await petsApi.list(
          selectedFilter === 'ALL' ? undefined : selectedFilter,
        );
        setPets(data);
      } catch (error) {
        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : 'No se pudo conectar al servidor.',
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [],
  );

  useFocusEffect(
    useCallback(() => {
      void loadPets(filter, pets.length > 0 ? 'refresh' : 'initial');
    }, [filter, loadPets]),
  );

  const handleFilterChange = (next: FilterValue) => {
    setFilter(next);
    void loadPets(next, 'initial');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <AppText variant="titleLg">Bitácora de Mascotas</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Actualizar bitácora"
          onPress={() => void loadPets(filter, 'refresh')}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.iconButtonPressed,
          ]}
        >
          <MaterialIcons name="refresh" size={22} color={colors.warmCharcoal} />
        </Pressable>
      </View>

      <View style={styles.filtersRow}>
        {FILTERS.map((item) => {
          const active = filter === item.value;
          return (
            <Pressable
              key={item.value}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => handleFilterChange(item.value)}
              style={[styles.filterPill, active && styles.filterPillActive]}
            >
              <AppText
                variant="labelMd"
                color={active ? colors.onPrimary : colors.warmCharcoal}
              >
                {item.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {errorMessage ? (
        <View style={styles.offlineBanner} accessibilityRole="alert">
          <View style={styles.offlineLeft}>
            <MaterialIcons name="cloud-off" size={20} color={colors.brickRed} />
            <AppText
              variant="bodyMd"
              color={colors.errorText}
              style={styles.offlineText}
            >
              {errorMessage}
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => void loadPets(filter, 'initial')}
            style={styles.retryButton}
          >
            <AppText variant="labelMd" color={colors.terracotta}>
              Reintentar
            </AppText>
          </Pressable>
        </View>
      ) : null}

      {loading ? (
        <View style={styles.loadingState}>
          <ActivityIndicator size="large" color={colors.terracotta} />
          <AppText variant="bodyMd" color={colors.warmTaupe}>
            Cargando publicaciones...
          </AppText>
        </View>
      ) : (
        <FlatList
          data={pets}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            pets.length === 0 && styles.emptyListContent,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadPets(filter, 'refresh')}
              colors={[colors.terracotta]}
              tintColor={colors.terracotta}
            />
          }
          ListHeaderComponent={
            pets.length > 0 ? (
              <View style={styles.pullHint}>
                <MaterialIcons
                  name="arrow-downward"
                  size={14}
                  color={colors.outline}
                />
                <AppText variant="labelSm" color={colors.outline}>
                  Desliza para actualizar
                </AppText>
              </View>
            ) : undefined
          }
          renderItem={({ item }) => (
            <PetCard
              pet={item}
              onPress={() => router.push(`/pet/${item.id}`)}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconCircle}>
                <MaterialIcons
                  name="pets"
                  size={34}
                  color={colors.terracotta}
                />
              </View>
              <AppText variant="titleLg" style={styles.emptyTitle}>
                Aún no hay mascotas aquí
              </AppText>
              <AppText
                variant="bodyMd"
                color={colors.warmTaupe}
                style={styles.emptyBody}
              >
                No encontramos registros en esta categoría. Desliza hacia abajo
                para actualizar o publica un reporte.
              </AppText>
              <Button
                title="Publicar mascota"
                icon="add-a-photo"
                onPress={() => router.push('/(tabs)/publish')}
                style={styles.emptyButton}
              />
            </View>
          }
        />
      )}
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
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonPressed: {
    backgroundColor: colors.surfaceVariant,
  },
  filtersRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.base,
    paddingBottom: spacing.base,
  },
  filterPill: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.cardWhite,
    borderWidth: 1,
    borderColor: colors.sandBorder,
  },
  filterPillActive: {
    backgroundColor: colors.primaryDeep,
    borderColor: colors.primaryDeep,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: spacing.xl,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.errorBg,
    borderWidth: 1,
    borderColor: colors.sandBorder,
    gap: spacing.sm,
  },
  offlineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
  },
  offlineText: {
    flex: 1,
  },
  retryButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  loadingState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  pullHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginBottom: spacing.md,
  },
  separator: {
    height: spacing.md,
  },
  emptyCard: {
    backgroundColor: colors.cardWhite,
    borderWidth: 1,
    borderColor: colors.sandBorder,
    borderRadius: radius.xl,
    borderCurve: 'continuous',
    padding: spacing.xl,
    alignItems: 'center',
    boxShadow: shadows.card,
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: radius.full,
    backgroundColor: colors.terracottaSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.base,
  },
  emptyTitle: {
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
  emptyBody: {
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  emptyButton: {
    width: '100%',
  },
});

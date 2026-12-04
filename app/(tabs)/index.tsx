import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { PetCard } from '@/components/PetCard';
import { ApiError, petsApi } from '@/services/api';
import { colors, fontFamilies, radius, shadows, spacing } from '@/theme';
import {
  Pet,
  PET_TYPE_LABEL,
  PetType,
  Species,
  SPECIES_LABEL,
} from '@/types/models';

type StatusFilterValue = 'ALL' | PetType;
type SpeciesFilterValue = 'ALL' | Species;

const STATUS_FILTERS: { label: string; value: StatusFilterValue }[] = [
  { label: 'Todos', value: 'ALL' },
  { label: 'Perdido', value: 'LOST' },
  { label: 'Adopción', value: 'ADOPTION' },
];

const SPECIES_FILTERS: { label: string; value: SpeciesFilterValue }[] = [
  { label: 'Todas', value: 'ALL' },
  { label: 'Perro', value: 'DOG' },
  { label: 'Gato', value: 'CAT' },
  { label: 'Otro', value: 'OTHER' },
];

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export default function FeedScreen() {
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('ALL');
  const [speciesFilter, setSpeciesFilter] = useState<SpeciesFilterValue>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPets = useCallback(async (mode: 'initial' | 'refresh' = 'initial') => {
    if (mode === 'refresh') {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErrorMessage(null);

    try {
      const data = await petsApi.list();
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
  }, []);

  useFocusEffect(
    useCallback(() => {
      void loadPets(pets.length > 0 ? 'refresh' : 'initial');
    }, [loadPets]),
  );

  const hasActiveFilters =
    statusFilter !== 'ALL' ||
    speciesFilter !== 'ALL' ||
    searchQuery.trim().length > 0;

  const filteredPets = useMemo(() => {
    const normalizedQuery = normalizeText(searchQuery.trim());

    return pets.filter((pet) => {
      if (statusFilter !== 'ALL' && pet.type !== statusFilter) {
        return false;
      }
      if (speciesFilter !== 'ALL' && pet.species !== speciesFilter) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }

      const searchable = normalizeText(
        [
          pet.name,
          pet.location ?? '',
          pet.description,
          SPECIES_LABEL[pet.species],
          PET_TYPE_LABEL[pet.type],
          pet.user?.fullName ?? '',
        ].join(' '),
      );

      return searchable.includes(normalizedQuery);
    });
  }, [pets, statusFilter, speciesFilter, searchQuery]);

  const handleClearFilters = () => {
    setStatusFilter('ALL');
    setSpeciesFilter('ALL');
    setSearchQuery('');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <AppText variant="titleLg">Bitácora de Mascotas</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Actualizar bitácora"
          onPress={() => void loadPets('refresh')}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.iconButtonPressed,
          ]}
        >
          <MaterialIcons name="refresh" size={22} color={colors.warmCharcoal} />
        </Pressable>
      </View>

      <View style={styles.controlsSection}>
        {/* Search Bar */}
        <View
          style={[
            styles.searchBox,
            searchFocused && styles.searchBoxFocused,
          ]}
        >
          <MaterialIcons name="search" size={20} color={colors.warmTaupe} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            placeholder="Buscar por nombre, raza o zona..."
            placeholderTextColor={colors.lightOutline}
            returnKeyType="search"
            accessibilityLabel="Buscar mascotas"
            style={styles.searchInput}
          />
          {searchQuery.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Limpiar búsqueda"
              hitSlop={10}
              onPress={() => setSearchQuery('')}
              style={styles.clearButton}
            >
              <MaterialIcons name="close" size={18} color={colors.warmTaupe} />
            </Pressable>
          ) : null}
        </View>

        {/* Filters: Status & Species */}
        <View style={styles.filtersGroup}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.statusChipsRow}
          >
            {STATUS_FILTERS.map((item) => {
              const active = statusFilter === item.value;
              return (
                <Pressable
                  key={item.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setStatusFilter(item.value)}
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
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.speciesChipsRow}
          >
            <AppText
              variant="labelSm"
              color={colors.warmTaupe}
              style={styles.speciesLabel}
            >
              Especie:
            </AppText>
            {SPECIES_FILTERS.map((item) => {
              const active = speciesFilter === item.value;
              return (
                <Pressable
                  key={item.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setSpeciesFilter(item.value)}
                  style={[
                    styles.speciesChip,
                    active && styles.speciesChipActive,
                  ]}
                >
                  <AppText
                    variant="labelSm"
                    color={active ? colors.primaryDeep : colors.warmTaupe}
                  >
                    {item.label}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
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
            onPress={() => void loadPets('initial')}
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
          data={filteredPets}
          keyExtractor={(item) => item.id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={[
            styles.listContent,
            filteredPets.length === 0 && styles.emptyListContent,
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void loadPets('refresh')}
              colors={[colors.terracotta]}
              tintColor={colors.terracotta}
            />
          }
          ListHeaderComponent={
            filteredPets.length > 0 ? (
              <View style={styles.pullHint}>
                <MaterialIcons
                  name="arrow-downward"
                  size={14}
                  color={colors.warmTaupe}
                />
                <AppText variant="labelSm" color={colors.warmTaupe}>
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
                  name={hasActiveFilters ? 'search-off' : 'pets'}
                  size={34}
                  color={colors.terracotta}
                />
              </View>
              <AppText variant="titleLg" style={styles.emptyTitle}>
                {hasActiveFilters
                  ? 'Sin coincidencias'
                  : 'Aún no hay mascotas aquí'}
              </AppText>
              <AppText
                variant="bodyMd"
                color={colors.warmTaupe}
                style={styles.emptyBody}
              >
                {hasActiveFilters
                  ? 'No encontramos mascotas con esos filtros o búsqueda. Prueba limpiando los filtros.'
                  : 'No encontramos registros en esta categoría. Desliza hacia abajo para actualizar o publica un reporte.'}
              </AppText>
              {hasActiveFilters ? (
                <Button
                  title="Limpiar filtros"
                  variant="secondary"
                  icon="filter-alt-off"
                  onPress={handleClearFilters}
                  style={styles.emptyButton}
                />
              ) : (
                <Button
                  title="Publicar mascota"
                  icon="add-a-photo"
                  onPress={() => router.push('/(tabs)/publish')}
                  style={styles.emptyButton}
                />
              )}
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
  controlsSection: {
    paddingTop: spacing.base,
    paddingBottom: spacing.md,
    gap: 14,
  },
  searchBox: {
    marginHorizontal: spacing.lg,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.cardWhite,
    borderWidth: 1,
    borderColor: colors.sandBorder,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
  },
  searchBoxFocused: {
    borderColor: colors.terracotta,
    borderWidth: 1.5,
  },
  searchInput: {
    flex: 1,
    fontFamily: fontFamilies.bodyRegular,
    fontSize: 15,
    color: colors.warmCharcoal,
    paddingVertical: 10,
  },
  clearButton: {
    padding: 4,
  },
  filtersGroup: {
    gap: 10,
  },
  statusChipsRow: {
    paddingHorizontal: spacing.lg,
    gap: 10,
    alignItems: 'center',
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
  speciesChipsRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
    alignItems: 'center',
  },
  speciesLabel: {
    marginRight: 2,
  },
  speciesChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: colors.cardWhite,
    borderWidth: 1,
    borderColor: colors.sandBorder,
  },
  speciesChipActive: {
    backgroundColor: colors.terracottaSoft,
    borderColor: colors.terracotta,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: spacing.lg,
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
    paddingTop: spacing.xs,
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
    gap: 6,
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

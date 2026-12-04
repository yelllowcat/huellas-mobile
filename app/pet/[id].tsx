import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { ApiError, petsApi } from '@/services/api';
import { colors, radius, spacing } from '@/theme';
import { Pet, SPECIES_LABEL } from '@/types/models';

export default function PetDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const [pet, setPet] = useState<Pet | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPet = useCallback(async () => {
    if (!id) {
      return;
    }
    setLoading(true);
    setErrorMessage(null);
    try {
      const data = await petsApi.getById(id);
      setPet(data);
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError
          ? error.message
          : 'No se pudo cargar el detalle de la mascota.',
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadPet();
  }, [loadPet]);

  const handleCallPublisher = async () => {
    if (!pet?.user.phone) {
      return;
    }
    const sanitized = pet.user.phone.replace(/[^\d+]/g, '');
    const telUrl = `tel:${sanitized}`;
    try {
      const supported = await Linking.canOpenURL(telUrl);
      if (supported) {
        await Linking.openURL(telUrl);
      } else {
        Alert.alert('Teléfono de contacto', pet.user.phone);
      }
    } catch {
      Alert.alert('Teléfono de contacto', pet.user.phone);
    }
  };

  const handleDelete = () => {
    if (!pet) {
      return;
    }
    Alert.alert(
      'Dar de baja publicación',
      `¿Confirmas que deseas eliminar la publicación de "${pet.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Dar de baja',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await petsApi.remove(pet.id);
              router.back();
            } catch (error) {
              Alert.alert(
                'Error',
                error instanceof ApiError
                  ? error.message
                  : 'No se pudo dar de baja la publicación.',
              );
              setDeleting(false);
            }
          },
        },
      ],
    );
  };

  const isOwner = Boolean(user && pet && pet.userId === user.id);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver a bitácora"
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
        <AppText variant="titleLg">Detalle de Mascota</AppText>
      </View>

      {loading ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={colors.primaryDeep} />
        </View>
      ) : errorMessage || !pet ? (
        <View style={styles.centerState}>
          <MaterialIcons name="cloud-off" size={36} color={colors.brickRed} />
          <AppText variant="bodyLg" style={styles.errorTitle}>
            {errorMessage || 'Publicación no encontrada.'}
          </AppText>
          <Button
            title="Reintentar"
            variant="secondary"
            onPress={() => void loadPet()}
          />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.photoWrapper}>
            <Image
              source={{ uri: pet.photoUrl }}
              style={styles.heroImage}
              contentFit="cover"
              transition={250}
            />
          </View>

          <View style={styles.body}>
            <View style={styles.identitySection}>
              <StatusBadge type={pet.type} />
              <AppText variant="headlineMd">{pet.name}</AppText>
              <AppText variant="bodyMd" color={colors.warmTaupe}>
                Especie: {SPECIES_LABEL[pet.species]}
              </AppText>
            </View>

            <View style={styles.descriptionSection}>
              <AppText variant="titleMd">Descripción</AppText>
              <AppText variant="bodyMd" color={colors.warmCharcoal}>
                {pet.description}
              </AppText>
            </View>

            <View style={styles.contactCard}>
              <AppText variant="labelMd" color={colors.warmCharcoal}>
                Datos de contacto del publicador
              </AppText>
              <View style={styles.contactRow}>
                <View style={styles.contactInfo}>
                  <AppText variant="titleMd" numberOfLines={1}>
                    {pet.user.fullName}
                  </AppText>
                  <AppText
                    variant="bodyMd"
                    color={colors.warmTaupe}
                    style={styles.phoneText}
                  >
                    {pet.user.phone}
                  </AppText>
                </View>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Llamar a ${pet.user.fullName}`}
                  onPress={() => void handleCallPublisher()}
                  style={({ pressed }) => [
                    styles.contactButton,
                    pressed && styles.contactButtonPressed,
                  ]}
                >
                  <MaterialIcons
                    name="call"
                    size={18}
                    color={colors.onPrimary}
                  />
                  <AppText variant="labelMd" color={colors.onPrimary}>
                    Contactar
                  </AppText>
                </Pressable>
              </View>
            </View>

            {isOwner ? (
              <View style={styles.authorFooter}>
                <Button
                  title="Dar de baja publicación"
                  icon="delete-outline"
                  variant="destructive"
                  loading={deleting}
                  loadingLabel="Eliminando..."
                  onPress={handleDelete}
                />
              </View>
            ) : null}
          </View>
        </ScrollView>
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
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    backgroundColor: colors.softCream,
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
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    gap: spacing.base,
  },
  errorTitle: {
    textAlign: 'center',
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  photoWrapper: {
    width: '100%',
    height: 264,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surfaceVariant,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  body: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    gap: spacing.xl,
  },
  identitySection: {
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  descriptionSection: {
    gap: spacing.sm,
  },
  contactCard: {
    backgroundColor: colors.warmSand,
    borderWidth: 1,
    borderColor: colors.sandBorder,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    padding: spacing.base,
    gap: 14,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  contactInfo: {
    flex: 1,
    gap: 2,
  },
  phoneText: {
    fontVariant: ['tabular-nums'],
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: spacing.base,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    backgroundColor: colors.statusAdoptionText,
  },
  contactButtonPressed: {
    opacity: 0.88,
  },
  authorFooter: {
    paddingTop: spacing.base,
    borderTopWidth: 1,
    borderTopColor: colors.sandBorder,
  },
});

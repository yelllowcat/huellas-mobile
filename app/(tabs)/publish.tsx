import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { FullscreenImageModal } from '@/components/FullscreenImageModal';
import { KeyboardAwareScrollView } from '@/components/KeyboardAwareScrollView';
import { TextField } from '@/components/TextField';
import { useDialog } from '@/context/DialogContext';
import { ApiError, petsApi } from '@/services/api';
import { colors, radius, spacing } from '@/theme';
import { PetType, Species } from '@/types/models';
import {
  FORM_LIMITS,
  validateDescription,
  validateLocation,
  validatePetName,
} from '@/utils/validation';

const SPECIES_OPTIONS: { label: string; value: Species }[] = [
  { label: 'Perro', value: 'DOG' },
  { label: 'Gato', value: 'CAT' },
  { label: 'Otro', value: 'OTHER' },
];

export default function PublishScreen() {
  const { showDialog } = useDialog();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoMimeType, setPhotoMimeType] = useState<string | undefined>(
    undefined,
  );
  const [petType, setPetType] = useState<PetType>('LOST');
  const [name, setName] = useState('');
  const [species, setSpecies] = useState<Species>('DOG');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    photo?: string;
    name?: string;
    location?: string;
    description?: string;
  }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [previewModalVisible, setPreviewModalVisible] = useState(false);

  const applyPickedAsset = (asset: ImagePicker.ImagePickerAsset) => {
    setPhotoUri(asset.uri);
    setPhotoMimeType(asset.mimeType ?? 'image/jpeg');
    setFieldErrors((prev) => ({ ...prev, photo: undefined }));
    setFormError(null);
  };

  const handleOpenCamera = async () => {
    if (uploading) {
      return;
    }

    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      showDialog({
        title: 'Permiso de cámara requerido',
        message:
          'Necesitamos acceso a la cámara para capturar la fotografía de la mascota.',
        icon: 'photo-camera',
        confirmLabel: 'Entendido',
      });
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.75,
    });

    if (!result.canceled && result.assets[0]) {
      applyPickedAsset(result.assets[0]);
    }
  };

  const handleOpenGallery = async () => {
    if (uploading) {
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      showDialog({
        title: 'Permiso de galería requerido',
        message:
          'Necesitamos acceso a tu galería para seleccionar una fotografía de la mascota.',
        icon: 'photo-library',
        confirmLabel: 'Entendido',
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.75,
    });

    if (!result.canceled && result.assets[0]) {
      applyPickedAsset(result.assets[0]);
    }
  };

  const validateAll = () => {
    const errors = {
      photo: photoUri
        ? undefined
        : 'Toma una fotografía o selecciona una desde tu galería.',
      name: validatePetName(name),
      location: validateLocation(location, petType),
      description: validateDescription(description),
    };
    setFieldErrors(errors);
    return !Boolean(
      errors.photo || errors.name || errors.location || errors.description,
    );
  };

  const resetForm = () => {
    setPhotoUri(null);
    setPhotoMimeType(undefined);
    setPetType('LOST');
    setName('');
    setSpecies('DOG');
    setLocation('');
    setDescription('');
    setFieldErrors({});
    setFormError(null);
  };

  const handleSubmit = async () => {
    setFormError(null);
    if (!validateAll() || !photoUri) {
      return;
    }

    setUploading(true);
    try {
      await petsApi.create({
        name: name.trim(),
        species,
        type: petType,
        location: location.trim(),
        description: description.trim(),
        photoUri,
        photoMimeType,
      });

      resetForm();
      router.replace('/(tabs)');
    } catch (error) {
      setFormError(
        error instanceof ApiError
          ? error.message
          : 'No se pudo guardar la publicación. Intenta nuevamente.',
      );
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <AppText variant="titleLg">Nueva publicación</AppText>
      </View>

      <KeyboardAwareScrollView contentContainerStyle={styles.scrollContent}>
        {/* Camera + Gallery capture section */}
        <View style={styles.cameraSection}>
          {photoUri ? (
            <View style={styles.previewContainer}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ver fotografía en pantalla completa"
                onPress={() => setPreviewModalVisible(true)}
                style={styles.previewPressable}
              >
                <Image
                  source={{ uri: photoUri }}
                  style={styles.previewImage}
                  contentFit="cover"
                />
              </Pressable>
              {!uploading ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Volver a tomar fotografía"
                  onPress={() => void handleOpenCamera()}
                  style={({ pressed }) => [
                    styles.retakePill,
                    pressed && styles.retakePillPressed,
                  ]}
                >
                  <MaterialIcons
                    name="photo-camera"
                    size={18}
                    color={colors.warmCharcoal}
                  />
                  <AppText variant="labelMd" color={colors.warmCharcoal}>
                    Volver a tomar
                  </AppText>
                </Pressable>
              ) : null}
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tomar fotografía con cámara"
              onPress={() => void handleOpenCamera()}
              style={({ pressed }) => [
                styles.cameraDropzone,
                Boolean(fieldErrors.photo) && styles.cameraDropzoneError,
                pressed && styles.cameraDropzonePressed,
              ]}
            >
              <View style={styles.cameraIconBadge}>
                <MaterialIcons
                  name="photo-camera"
                  size={24}
                  color={colors.primaryDeep}
                />
              </View>
              <AppText variant="labelMd" color={colors.primaryDeep}>
                Tomar fotografía con cámara
              </AppText>
            </Pressable>
          )}

          <Pressable
            disabled={uploading}
            accessibilityRole="button"
            accessibilityLabel="Añadir foto desde galería"
            onPress={() => void handleOpenGallery()}
            style={({ pressed }) => [
              styles.galleryButton,
              pressed && !uploading && styles.galleryButtonPressed,
              uploading && styles.galleryButtonDisabled,
            ]}
          >
            <MaterialIcons
              name="photo-library"
              size={20}
              color={colors.primaryDeep}
            />
            <AppText variant="labelMd" color={colors.warmCharcoal}>
              {photoUri
                ? 'Cambiar foto desde galería'
                : 'Añadir foto desde galería'}
            </AppText>
          </Pressable>

          {fieldErrors.photo ? (
            <View style={styles.inlineError} accessibilityRole="alert">
              <MaterialIcons
                name="error-outline"
                size={14}
                color={colors.brickRed}
              />
              <AppText variant="labelSm" color={colors.brickRed}>
                {fieldErrors.photo}
              </AppText>
            </View>
          ) : null}
        </View>

        {/* Tipo Segmented Selector */}
        <View style={styles.fieldGroup}>
          <AppText variant="labelMd">Tipo</AppText>
          <View style={styles.typeRow}>
            <Pressable
              disabled={uploading}
              accessibilityRole="button"
              accessibilityState={{ selected: petType === 'LOST' }}
              onPress={() => {
                setPetType('LOST');
                if (fieldErrors.location) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    location: validateLocation(location, 'LOST'),
                  }));
                }
              }}
              style={[
                styles.typeOption,
                petType === 'LOST'
                  ? styles.typeOptionLostActive
                  : styles.typeOptionLostInactive,
              ]}
            >
              <MaterialIcons
                name="campaign"
                size={18}
                color={
                  petType === 'LOST' ? colors.onPrimary : colors.statusLostText
                }
              />
              <AppText
                variant="labelMd"
                color={
                  petType === 'LOST' ? colors.onPrimary : colors.statusLostText
                }
              >
                Perdido
              </AppText>
            </Pressable>

            <Pressable
              disabled={uploading}
              accessibilityRole="button"
              accessibilityState={{ selected: petType === 'ADOPTION' }}
              onPress={() => {
                setPetType('ADOPTION');
                if (fieldErrors.location) {
                  setFieldErrors((prev) => ({
                    ...prev,
                    location: validateLocation(location, 'ADOPTION'),
                  }));
                }
              }}
              style={[
                styles.typeOption,
                petType === 'ADOPTION'
                  ? styles.typeOptionAdoptionActive
                  : styles.typeOptionAdoptionInactive,
              ]}
            >
              <MaterialIcons
                name="volunteer-activism"
                size={18}
                color={
                  petType === 'ADOPTION'
                    ? colors.onPrimary
                    : colors.statusAdoptionText
                }
              />
              <AppText
                variant="labelMd"
                color={
                  petType === 'ADOPTION'
                    ? colors.onPrimary
                    : colors.statusAdoptionText
                }
              >
                Adopción
              </AppText>
            </Pressable>
          </View>
        </View>

        <TextField
          label="Nombre de la mascota"
          placeholder="Ej. Canela"
          editable={!uploading}
          characterCount={{
            current: name.length,
            max: FORM_LIMITS.PET_NAME_MAX,
          }}
          value={name}
          onChangeText={(value) => {
            setName(value);
            setFormError(null);
            if (
              fieldErrors.name ||
              value.trim().length > FORM_LIMITS.PET_NAME_MAX
            ) {
              setFieldErrors((prev) => ({
                ...prev,
                name: validatePetName(value),
              }));
            }
          }}
          onBlur={() =>
            setFieldErrors((prev) => ({
              ...prev,
              name: validatePetName(name),
            }))
          }
          error={fieldErrors.name}
        />

        <View style={styles.fieldGroup}>
          <AppText variant="labelMd">Especie</AppText>
          <View style={styles.speciesRow}>
            {SPECIES_OPTIONS.map((option) => {
              const selected = species === option.value;
              return (
                <Pressable
                  key={option.value}
                  disabled={uploading}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => setSpecies(option.value)}
                  style={[
                    styles.speciesPill,
                    selected && styles.speciesPillActive,
                  ]}
                >
                  <AppText
                    variant="labelMd"
                    color={selected ? colors.onPrimary : colors.warmCharcoal}
                  >
                    {option.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <TextField
          label={
            petType === 'LOST' ? 'Zona donde se perdió' : 'Área de adopción'
          }
          icon="location-on"
          placeholder={
            petType === 'LOST'
              ? 'Ej. Col. Centro, Parque Morelos'
              : 'Ej. Col. Narvarte, entrega en zona centro'
          }
          editable={!uploading}
          characterCount={{
            current: location.length,
            max: FORM_LIMITS.LOCATION_MAX,
          }}
          value={location}
          onChangeText={(value) => {
            setLocation(value);
            setFormError(null);
            if (
              fieldErrors.location ||
              value.trim().length > FORM_LIMITS.LOCATION_MAX
            ) {
              setFieldErrors((prev) => ({
                ...prev,
                location: validateLocation(value, petType),
              }));
            }
          }}
          onBlur={() =>
            setFieldErrors((prev) => ({
              ...prev,
              location: validateLocation(location, petType),
            }))
          }
          error={fieldErrors.location}
        />

        <TextField
          label="Descripción"
          placeholder="Señas particulares, collar, zona donde se vio o carácter..."
          multiline
          numberOfLines={4}
          editable={!uploading}
          characterCount={{
            current: description.length,
            max: FORM_LIMITS.DESCRIPTION_MAX,
          }}
          helperText={`Mínimo ${FORM_LIMITS.DESCRIPTION_MIN} caracteres`}
          value={description}
          onChangeText={(value) => {
            setDescription(value);
            setFormError(null);
            if (
              fieldErrors.description ||
              value.trim().length > FORM_LIMITS.DESCRIPTION_MAX
            ) {
              setFieldErrors((prev) => ({
                ...prev,
                description: validateDescription(value),
              }));
            }
          }}
          onBlur={() =>
            setFieldErrors((prev) => ({
              ...prev,
              description: validateDescription(description),
            }))
          }
          error={fieldErrors.description}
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
          title="Guardar publicación"
          onPress={handleSubmit}
          loading={uploading}
          loadingLabel="Subiendo imagen..."
          style={styles.submitButton}
        />
      </KeyboardAwareScrollView>

      <FullscreenImageModal
        visible={previewModalVisible}
        uri={photoUri}
        title={name.trim() || 'Vista previa'}
        onClose={() => setPreviewModalVisible(false)}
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
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.sandBorder,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  cameraSection: {
    gap: spacing.md,
  },
  cameraDropzone: {
    height: 172,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    backgroundColor: colors.warmSand,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  cameraDropzoneError: {
    borderColor: colors.brickRed,
  },
  cameraDropzonePressed: {
    opacity: 0.85,
  },
  cameraIconBadge: {
    width: 52,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.cardWhite,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.sandBorder,
  },
  previewContainer: {
    height: 210,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.sandBorder,
    backgroundColor: colors.warmSand,
  },
  previewPressable: {
    width: '100%',
    height: '100%',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  retakePill: {
    position: 'absolute',
    right: spacing.md,
    bottom: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.sandBorder,
  },
  retakePillPressed: {
    opacity: 0.8,
  },
  galleryButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.cardWhite,
    borderWidth: 1,
    borderColor: colors.sandBorder,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
  },
  galleryButtonPressed: {
    backgroundColor: colors.surfaceVariant,
  },
  galleryButtonDisabled: {
    opacity: 0.5,
  },
  inlineError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  fieldGroup: {
    gap: spacing.sm,
  },
  typeRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  typeOption: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1,
  },
  typeOptionLostActive: {
    backgroundColor: colors.statusLostText,
    borderColor: colors.statusLostText,
  },
  typeOptionLostInactive: {
    backgroundColor: colors.statusLostBg,
    borderColor: colors.sandBorder,
  },
  typeOptionAdoptionActive: {
    backgroundColor: colors.statusAdoptionText,
    borderColor: colors.statusAdoptionText,
  },
  typeOptionAdoptionInactive: {
    backgroundColor: colors.statusAdoptionBg,
    borderColor: colors.sandBorder,
  },
  speciesRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  speciesPill: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderCurve: 'continuous',
    backgroundColor: colors.cardWhite,
    borderWidth: 1,
    borderColor: colors.sandBorder,
  },
  speciesPillActive: {
    backgroundColor: colors.primaryDeep,
    borderColor: colors.primaryDeep,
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
});

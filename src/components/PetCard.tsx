import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, shadows, spacing } from '@/theme';
import { Pet, SPECIES_LABEL } from '@/types/models';
import { AppText } from './AppText';
import { StatusBadge } from './StatusBadge';

interface PetCardProps {
  pet: Pet;
  onPress: () => void;
  onDeletePress?: () => void;
  deleting?: boolean;
}

export function PetCard({
  pet,
  onPress,
  onDeletePress,
  deleting = false,
}: PetCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ver detalle de ${pet.name}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <Image
        source={{ uri: pet.photoUrl }}
        style={styles.thumbnail}
        contentFit="cover"
        transition={200}
      />
      <View style={styles.info}>
        <AppText variant="titleMd" numberOfLines={1}>
          {pet.name}
        </AppText>
        <AppText variant="bodyMd" color={colors.warmTaupe} numberOfLines={1}>
          {pet.location
            ? `${SPECIES_LABEL[pet.species]} • ${pet.location}`
            : SPECIES_LABEL[pet.species]}
        </AppText>
        <View style={styles.badgeSpacer}>
          <StatusBadge type={pet.type} />
        </View>
      </View>
      {onDeletePress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Eliminar publicación de ${pet.name}`}
          hitSlop={10}
          disabled={deleting}
          onPress={(e) => {
            e.stopPropagation();
            onDeletePress();
          }}
          style={({ pressed }) => [
            styles.deleteButton,
            pressed && styles.deletePressed,
            deleting && styles.deleteDisabled,
          ]}
        >
          <MaterialIcons name="delete-outline" size={22} color={colors.brickRed} />
        </Pressable>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.cardWhite,
    borderWidth: 1,
    borderColor: colors.sandBorder,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    padding: 14,
    gap: spacing.base,
    boxShadow: shadows.card,
  },
  cardPressed: {
    backgroundColor: colors.surfaceVariant,
  },
  thumbnail: {
    width: 80,
    height: 80,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceVariant,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  badgeSpacer: {
    marginTop: 4,
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deletePressed: {
    backgroundColor: colors.errorBg,
  },
  deleteDisabled: {
    opacity: 0.4,
  },
});

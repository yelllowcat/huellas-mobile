import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme';
import { PET_TYPE_LABEL, PetType } from '@/types/models';
import { AppText } from './AppText';

interface StatusBadgeProps {
  type: PetType;
}

export function StatusBadge({ type }: StatusBadgeProps) {
  const isLost = type === 'LOST';
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: isLost
            ? colors.statusLostBg
            : colors.statusAdoptionBg,
        },
      ]}
    >
      <AppText
        variant="labelSm"
        color={isLost ? colors.statusLostText : colors.statusAdoptionText}
      >
        {PET_TYPE_LABEL[type]}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
});

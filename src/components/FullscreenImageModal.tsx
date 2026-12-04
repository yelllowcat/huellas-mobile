import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { colors, radius, spacing } from '@/theme';

interface FullscreenImageModalProps {
  visible: boolean;
  uri: string | null;
  title?: string;
  onClose: () => void;
}

export function FullscreenImageModal({
  visible,
  uri,
  title,
  onClose,
}: FullscreenImageModalProps) {
  const insets = useSafeAreaInsets();

  if (!uri) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar imagen en pantalla completa"
          onPress={onClose}
          style={styles.imageStage}
        >
          <Image
            source={{ uri }}
            style={styles.fullImage}
            contentFit="contain"
            transition={200}
          />
        </Pressable>

        <View
          pointerEvents="box-none"
          style={[
            styles.topBar,
            { paddingTop: Math.max(insets.top, spacing.base) + spacing.sm },
          ]}
        >
          {title ? (
            <View style={styles.titlePill}>
              <AppText
                variant="labelMd"
                color={colors.softCream}
                numberOfLines={1}
              >
                {title}
              </AppText>
            </View>
          ) : (
            <View />
          )}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar vista completa"
            hitSlop={10}
            onPress={onClose}
            style={({ pressed }) => [
              styles.closeButton,
              pressed && styles.closeButtonPressed,
            ]}
          >
            <MaterialIcons name="close" size={24} color={colors.softCream} />
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 21, 19, 0.96)',
  },
  imageStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullImage: {
    width: '100%',
    height: '100%',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    gap: spacing.md,
  },
  titlePill: {
    maxWidth: '72%',
    backgroundColor: 'rgba(43, 38, 35, 0.72)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  closeButton: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: 'rgba(43, 38, 35, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(250, 247, 242, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonPressed: {
    opacity: 0.75,
  },
});

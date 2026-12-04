import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { HuellasLogo, PawWatermark } from '@/components/HuellasLogo';
import { useAuth } from '@/context/AuthContext';
import { colors, spacing } from '@/theme';

export default function SplashRoute() {
  const { isHydrating, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isHydrating) {
      return;
    }

    const timer = setTimeout(() => {
      if (isAuthenticated) {
        router.replace('/(tabs)');
      } else {
        router.replace('/(auth)/login');
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [isHydrating, isAuthenticated]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.watermarkTopLeft} pointerEvents="none">
        <PawWatermark size={96} />
      </View>
      <View style={styles.watermarkTopRight} pointerEvents="none">
        <PawWatermark size={76} />
      </View>
      <View style={styles.watermarkBottom} pointerEvents="none">
        <PawWatermark size={112} />
      </View>

      <View style={styles.center}>
        <HuellasLogo size="lg" />
        <AppText variant="headlineLg" style={styles.title}>
          Huellas
        </AppText>
        <AppText
          variant="bodyMd"
          color={colors.warmTaupe}
          style={styles.subtitle}
        >
          Comunidad de rescate y adopción
        </AppText>
      </View>

      <View style={styles.footer}>
        <ActivityIndicator size="small" color={colors.terracotta} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.softCream,
    justifyContent: 'space-between',
    paddingVertical: spacing.section,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  title: {
    marginTop: spacing.lg,
  },
  subtitle: {
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: spacing.base,
  },
  watermarkTopLeft: {
    position: 'absolute',
    top: 64,
    left: -18,
    transform: [{ rotate: '-20deg' }],
  },
  watermarkTopRight: {
    position: 'absolute',
    top: 150,
    right: -12,
    transform: [{ rotate: '25deg' }],
  },
  watermarkBottom: {
    position: 'absolute',
    bottom: 90,
    left: 24,
    transform: [{ rotate: '15deg' }],
  },
});

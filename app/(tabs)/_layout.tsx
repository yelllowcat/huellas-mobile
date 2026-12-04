import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Redirect, Tabs } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Keyboard, Platform, Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/AppText';
import { ExplorarTabIcon } from '@/components/HuellasLogo';
import { useAuth } from '@/context/AuthContext';
import { colors, radius, shadows, spacing } from '@/theme';

type TabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>
>[0];

function HuellasTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
}: TabBarProps) {
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }
    const showSub = Keyboard.addListener('keyboardDidShow', () =>
      setKeyboardVisible(true),
    );
    const hideSub = Keyboard.addListener('keyboardDidHide', () =>
      setKeyboardVisible(false),
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  if (keyboardVisible) {
    return null;
  }

  return (
    <View
      style={[
        styles.tabBarWrapper,
        { paddingBottom: Math.max(10, insets.bottom) },
      ]}
    >
      <View style={styles.tabBarRow}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const descriptor = descriptors[route.key];
          const label =
            typeof descriptor?.options?.title === 'string'
              ? descriptor.options.title
              : route.name;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          if (route.name === 'publish') {
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: isFocused }}
                accessibilityLabel={label}
                onPress={onPress}
                style={styles.centerTabSlot}
              >
                {({ pressed }) => (
                  <>
                    <View
                      style={[
                        styles.publishFab,
                        pressed && styles.publishFabPressed,
                      ]}
                    >
                      <MaterialIcons
                        name="add-a-photo"
                        size={24}
                        color={colors.onPrimary}
                      />
                    </View>
                    <AppText
                      variant="labelSm"
                      color={
                        isFocused ? colors.primaryDeep : colors.warmCharcoal
                      }
                    >
                      {label}
                    </AppText>
                  </>
                )}
              </Pressable>
            );
          }

          const tintColor = isFocused ? colors.primaryDeep : colors.warmTaupe;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={label}
              onPress={onPress}
              style={styles.tabSlot}
            >
              {route.name === 'index' ? (
                <ExplorarTabIcon color={tintColor} size={23} />
              ) : (
                <MaterialIcons name="person" size={24} color={tintColor} />
              )}
              <AppText variant="labelSm" color={tintColor}>
                {label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const { isAuthenticated, isHydrating } = useAuth();

  if (!isHydrating && !isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      tabBar={(props) => <HuellasTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Explorar' }} />
      <Tabs.Screen name="publish" options={{ title: 'Publicar' }} />
      <Tabs.Screen name="profile" options={{ title: 'Mi Perfil' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    backgroundColor: colors.cardWhite,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.sandBorder,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.lg,
    overflow: 'visible',
    boxShadow: shadows.card,
  },
  tabBarRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    overflow: 'visible',
  },
  tabSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  centerTabSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 5,
    paddingBottom: 4,
    overflow: 'visible',
  },
  publishFab: {
    width: 54,
    height: 54,
    borderRadius: radius.full,
    marginTop: -28,
    backgroundColor: colors.primaryDeep,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    boxShadow: '0 4px 12px rgba(43, 38, 35, 0.22)',
  },
  publishFabPressed: {
    backgroundColor: colors.terracottaHover,
    transform: [{ scale: 0.96 }],
  },
});

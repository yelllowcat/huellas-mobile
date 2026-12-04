import React, { useEffect, useState } from 'react';
import {
  Keyboard,
  Platform,
  ScrollView,
  ScrollViewProps,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';

interface KeyboardAwareScrollViewProps extends ScrollViewProps {
  extraBottomPadding?: number;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export function KeyboardAwareScrollView({
  extraBottomPadding = 32,
  contentContainerStyle,
  children,
  ...props
}: KeyboardAwareScrollViewProps) {
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const flattened = StyleSheet.flatten(contentContainerStyle) || {};
  const basePaddingBottom =
    typeof flattened.paddingBottom === 'number'
      ? flattened.paddingBottom
      : typeof flattened.paddingVertical === 'number'
        ? flattened.paddingVertical
        : 24;

  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
      {...props}
      contentContainerStyle={[
        contentContainerStyle,
        keyboardHeight > 0
          ? { paddingBottom: basePaddingBottom + keyboardHeight + extraBottomPadding }
          : undefined,
      ]}
    >
      {children}
    </ScrollView>
  );
}

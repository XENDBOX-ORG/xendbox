import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import type { ViewStyle } from 'react-native';

import { colors } from '../../theme';

const { height: screenHeight } = Dimensions.get('window');

const SNAP_THRESHOLD = 100;

const webDragAreaStyle =
  Platform.OS === 'web'
    ? ({ touchAction: 'none' } as unknown as ViewStyle)
    : undefined;

export type SheetProps = {
  /** Whether the sheet is visible. */
  visible: boolean;
  /** Called when the backdrop is pressed, the close button is pressed, or the sheet is swiped down. */
  onClose: () => void;
  /** Children to render inside the sheet content area. */
  children: React.ReactNode;
  /** Title shown in the sheet header. */
  title?: string;
  /** Optional close button accessibility label. */
  closeLabel?: string;
  /** Whether the sheet can be dismissed by swiping down. */
  dismissable?: boolean;
  /** Leave the area outside the panel clear and pass map gestures through. */
  backdropTouchThrough?: boolean;
  /** Maximum sheet height as a fraction of the window height. */
  maxHeightRatio?: number;
};

export function Sheet({
  visible,
  onClose,
  children,
  title,
  closeLabel = 'Close sheet',
  dismissable = true,
  backdropTouchThrough = false,
  maxHeightRatio = 0.85,
}: SheetProps) {
  const translateY = useRef(new Animated.Value(screenHeight)).current;
  const [mounted, setMounted] = useState(visible);
  const isOpen = useRef(false);
  const onCloseRef = useRef(onClose);
  const dismissableRef = useRef(dismissable);

  onCloseRef.current = onClose;
  dismissableRef.current = dismissable;

  const requestClose = useCallback(() => {
    onCloseRef.current();
  }, []);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      isOpen.current = true;
      translateY.stopAnimation();
      translateY.setValue(screenHeight);
      Animated.timing(translateY, {
        toValue: 0,
        duration: 250,
        useNativeDriver: false,
      }).start();
      return;
    }

    if (!isOpen.current) return;

    translateY.stopAnimation();
    Animated.timing(translateY, {
      toValue: screenHeight,
      duration: 200,
      useNativeDriver: false,
    }).start(({ finished }) => {
      if (finished) {
        isOpen.current = false;
        setMounted(false);
      }
    });
  }, [visible, translateY]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () =>
        dismissableRef.current && isOpen.current,
      onMoveShouldSetPanResponder: (_, gestureState) =>
        dismissableRef.current && isOpen.current && gestureState.dy > 2,
      onPanResponderMove: (_, gestureState) => {
        translateY.setValue(Math.max(0, gestureState.dy));
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > SNAP_THRESHOLD || gestureState.vy > 0.5) {
          requestClose();
          return;
        }

        Animated.spring(translateY, {
          toValue: 0,
          speed: 20,
          bounciness: 0,
          useNativeDriver: false,
        }).start();
      },
      onPanResponderTerminate: () => {
        Animated.spring(translateY, {
          toValue: 0,
          speed: 20,
          bounciness: 0,
          useNativeDriver: false,
        }).start();
      },
      onPanResponderTerminationRequest: () => false,
    })
  ).current;

  if (!mounted) return null;

  return (
    <>
      {backdropTouchThrough ? null : (
        <TouchableWithoutFeedback onPress={requestClose} accessible={false}>
          <View style={styles.backdrop} />
        </TouchableWithoutFeedback>
      )}
      <Animated.View
        style={[
          styles.panel,
          {
            maxHeight: screenHeight * maxHeightRatio,
            transform: [{ translateY }],
          },
        ]}
        testID="sheet-panel"
      >
        <View
          style={[styles.dragArea, webDragAreaStyle]}
          testID="sheet-drag-handle"
          {...panResponder.panHandlers}
        >
          <View style={styles.handle} />
        </View>
        {title ? (
          <View style={styles.header}>
            <Text style={styles.title}>{title}</Text>
            <Pressable
              accessibilityLabel={closeLabel}
              accessibilityRole="button"
              onPress={requestClose}
              style={styles.closeButton}
              testID="sheet-close"
            >
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>
        ) : null}
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
  },
  panel: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    width: '100%',
    position: 'absolute',
    bottom: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  dragArea: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 40,
    paddingVertical: 10,
    width: '100%',
  },
  handle: {
    height: 4,
    width: 32,
    backgroundColor: '#D9D3C8',
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E0D6',
  },
  title: {
    color: colors.ink,
    fontFamily: 'Inter-SemiBold',
    fontSize: 18,
    lineHeight: 22,
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    color: colors.textMuted,
    fontSize: 16,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
});

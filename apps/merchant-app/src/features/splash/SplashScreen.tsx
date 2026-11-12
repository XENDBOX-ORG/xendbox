import { useCallback, useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  type ImageSourcePropType,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';

import splashLogo from '../../../assets/splash-logo.png';
import { FONT_MAP } from '../../shared/theme';

const COLORS = {
  primary: '#FF6A00',
  white: '#FFFFFF',
} as const;

/**
 * The Figma frame is 375 x 812. The logo tile starts at x=88, y=293.
 * The wordmark overlaps the bottom 36pt of the tile and hangs 3pt below it.
 * The tagline starts 255pt below the tile.
 */
const DESIGN = {
  frameWidth: 375,
  frameHeight: 812,
  logoSize: 200,
  logoRadius: 10,
  wordmarkOverhang: 3,
  wordmarkLineHeight: 39,
  wordmarkFontSize: 32,
  taglineGap: 255,
  taglineLineHeight: 19,
  taglineFontSize: 16,
} as const;

const DESIGN_CONTENT_HEIGHT =
  DESIGN.logoSize + DESIGN.taglineGap + DESIGN.taglineLineHeight;

/** Top whitespace / (top + bottom whitespace) in the Figma frame. */
const FREE_SPACE_RATIO = 293 / (DESIGN.frameHeight - DESIGN_CONTENT_HEIGHT);

const MIN_EDGE_GAP = 16;
const USE_NATIVE_DRIVER = Platform.OS !== 'web';

const LOGO_SOURCE: ImageSourcePropType =
  typeof splashLogo === 'string' ? { uri: splashLogo } : splashLogo;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export type SplashScreenProps = {
  /** Called once fonts are ready. Useful for hiding the native splash screen. */
  onReady?: () => void;
  /** Optional callback for moving on to the next screen. */
  onFinish?: () => void;
  /** Delay before `onFinish` is called, in milliseconds. */
  finishDelay?: number;
};

export function SplashScreen({
  onReady,
  onFinish,
  finishDelay = 2400,
}: SplashScreenProps) {
  const { width, height } = useWindowDimensions();

  const [fontsLoaded, fontError] = useFonts(FONT_MAP);
  const fontReady = fontsLoaded || Boolean(fontError);

  const wordmarkOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const didNotifyReady = useRef(false);

  const playReveal = useCallback(() => {
    wordmarkOpacity.setValue(0);
    taglineOpacity.setValue(0);

    Animated.sequence([
      Animated.delay(160),
      Animated.parallel([
        Animated.timing(wordmarkOpacity, {
          toValue: 1,
          duration: 520,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.sequence([
          Animated.delay(220),
          Animated.timing(taglineOpacity, {
            toValue: 1,
            duration: 520,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ]),
      ]),
    ]).start();
  }, [taglineOpacity, wordmarkOpacity]);

  useEffect(() => {
    if (!fontReady) return undefined;

    playReveal();

    return () => {
      wordmarkOpacity.stopAnimation();
      taglineOpacity.stopAnimation();
    };
  }, [fontReady, playReveal, taglineOpacity, wordmarkOpacity]);

  useEffect(() => {
    if (!fontReady || didNotifyReady.current) return;

    didNotifyReady.current = true;
    onReady?.();
  }, [fontReady, onReady]);

  useEffect(() => {
    if (!fontReady || !onFinish) return undefined;

    const timeout = setTimeout(onFinish, finishDelay);

    return () => clearTimeout(timeout);
  }, [finishDelay, fontReady, onFinish]);

  useEffect(() => {
    if (fontError && __DEV__) {
      console.warn('[SplashScreen] Could not load Inter fonts.', fontError);
    }
  }, [fontError]);

  const handlePressIn = useCallback(() => {
    Animated.spring(pressScale, {
      toValue: 0.96,
      speed: 40,
      bounciness: 0,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [pressScale]);

  const handlePressOut = useCallback(() => {
    Animated.spring(pressScale, {
      toValue: 1,
      speed: 28,
      bounciness: 7,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [pressScale]);

  if (!fontReady) {
    return <View style={styles.root} testID="splash-screen" />;
  }

  const scale = clamp(width / DESIGN.frameWidth, 0.85, 1.15);
  const logoSize = DESIGN.logoSize * scale;
  const wordmarkFontSize = DESIGN.wordmarkFontSize * scale;
  const wordmarkLineHeight = DESIGN.wordmarkLineHeight * scale;
  const taglineFontSize = DESIGN.taglineFontSize * scale;
  const taglineLineHeight = DESIGN.taglineLineHeight * scale;

  let gap = DESIGN.taglineGap * scale;
  const edgeGap = Math.max(MIN_EDGE_GAP, height * 0.03);
  const maxContentHeight = height - edgeGap * 2;

  if (logoSize + gap + taglineLineHeight > maxContentHeight) {
    gap = Math.max(
      MIN_EDGE_GAP * scale,
      maxContentHeight - logoSize - taglineLineHeight,
    );
  }

  const contentHeight = logoSize + gap + taglineLineHeight;
  const freeSpace = Math.max(0, height - contentHeight);
  const isTablet = Math.min(width, height) >= 600;

  const top = isTablet
    ? Math.max(0, (height - contentHeight) / 2)
    : Math.max(
        0,
        Math.min(freeSpace * FREE_SPACE_RATIO, freeSpace - edgeGap),
      );

  const left = Math.round((width - logoSize) / 2);

  const wordmarkTranslateY = wordmarkOpacity.interpolate({
    inputRange: [0, 1],
    outputRange: [8 * scale, 0],
  });
  const taglineTranslateY = taglineOpacity.interpolate({
    inputRange: [0, 1],
    outputRange: [8 * scale, 0],
  });

  return (
    <View style={styles.root} testID="splash-screen">
      <StatusBar style="light" />

      <View
        style={[
          styles.content,
          {
            top: Math.round(top),
            left,
            width: logoSize,
            height: contentHeight,
          },
        ]}
      >
        <Animated.View
          style={{
            width: logoSize,
            height: logoSize,
            transform: [{ scale: pressScale }],
          }}
        >
          <Pressable
            accessibilityHint="Replays the splash animation"
            accessibilityLabel="Xendbox logo"
            accessibilityRole="button"
            onPress={playReveal}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={{ width: logoSize, height: logoSize }}
            testID="splash-logo"
          >
            <Image
              accessible={false}
              resizeMode="cover"
              source={LOGO_SOURCE}
              style={{
                width: logoSize,
                height: logoSize,
                borderRadius: DESIGN.logoRadius * scale,
              }}
            />
            <Animated.Text
              numberOfLines={1}
              style={[
                styles.wordmark,
                {
                  bottom: -DESIGN.wordmarkOverhang * scale,
                  width: logoSize,
                  fontSize: wordmarkFontSize,
                  lineHeight: wordmarkLineHeight,
                  opacity: wordmarkOpacity,
                  transform: [{ translateY: wordmarkTranslateY }],
                },
              ]}
            >
              Xendbox
            </Animated.Text>
          </Pressable>
        </Animated.View>

        <Animated.Text
          numberOfLines={1}
          style={[
            styles.tagline,
            {
              top: logoSize + gap,
              width: logoSize,
              fontSize: taglineFontSize,
              lineHeight: taglineLineHeight,
              opacity: taglineOpacity,
              transform: [{ translateY: taglineTranslateY }],
            },
          ]}
        >
          Delivery made Smart!
        </Animated.Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.primary,
    overflow: 'hidden',
  },
  content: {
    position: 'absolute',
  },
  wordmark: {
    position: 'absolute',
    left: 0,
    color: COLORS.white,
    fontFamily: 'Inter-Bold',
    includeFontPadding: false,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  tagline: {
    position: 'absolute',
    left: 0,
    color: COLORS.white,
    fontFamily: 'Inter-Medium',
    includeFontPadding: false,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
});

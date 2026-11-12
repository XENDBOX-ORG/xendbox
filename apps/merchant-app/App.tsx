import { useCallback } from 'react';
import { Platform } from 'react-native';
import * as NativeSplashScreen from 'expo-splash-screen';

import { AppRoot } from './src/bootstrap/AppRoot';

if (Platform.OS !== 'web') {
  NativeSplashScreen.preventAutoHideAsync().catch(() => {
    // The native splash screen may already be hidden during development.
  });
  NativeSplashScreen.setOptions({ duration: 250, fade: true });
}

export default function App() {
  const handleSplashReady = useCallback(() => {
    if (Platform.OS !== 'web') {
      NativeSplashScreen.hideAsync().catch(() => {
        // Ignore races with the native splash screen being dismissed.
      });
    }
  }, []);

  return <AppRoot onSplashReady={handleSplashReady} />;
}

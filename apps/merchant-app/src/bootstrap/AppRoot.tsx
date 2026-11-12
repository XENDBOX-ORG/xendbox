import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SessionProvider } from '../auth/SessionProvider';
import { SplashScreen } from '../features/splash/SplashScreen';
import { RootNavigator } from '../navigation/RootNavigator';

export type AppRootProps = {
  onSplashReady?: () => void;
};

export function AppRoot({ onSplashReady }: AppRootProps) {
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return (
      <SplashScreen
        onReady={onSplashReady}
        onFinish={() => setShowSplash(false)}
      />
    );
  }

  return (
    <SafeAreaProvider>
      <SessionProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </SessionProvider>
    </SafeAreaProvider>
  );
}

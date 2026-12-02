import type { Meta, StoryObj } from '@storybook/react';
import { useFonts } from 'expo-font';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SessionProvider } from '../../auth/SessionProvider';
import { FONT_MAP } from '../../shared/theme';
import {
  UserTypeScreen,
  type UserTypeScreenProps,
} from './UserTypeScreen';

const INITIAL_METRICS = {
  frame: { height: 812, width: 375, x: 0, y: 0 },
  insets: { bottom: 34, left: 0, right: 0, top: 44 },
};

function UserTypeStory(args: UserTypeScreenProps) {
  const [fontsLoaded, fontError] = useFonts(FONT_MAP);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
      <SessionProvider>
        <View style={styles.stage}>
          <View style={styles.frame}>
            <UserTypeScreen {...args} />
          </View>
        </View>
      </SessionProvider>
    </SafeAreaProvider>
  );
}

const meta = {
  title: 'Screens/UserTypeScreen',
  component: UserTypeScreen,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => <UserTypeStory {...args} />,
} satisfies Meta<typeof UserTypeScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Expanded: Story = {
  args: {
    initialExpandedKey: 'individual-merchant',
  },
};

const styles = StyleSheet.create({
  stage: {
    alignItems: 'center',
    backgroundColor: '#E5E7EB',
    flex: 1,
  },
  frame: {
    backgroundColor: '#FFFFFF',
    height: 812,
    width: 375,
  },
});

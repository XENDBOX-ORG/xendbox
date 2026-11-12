import type { Meta, StoryObj } from '@storybook/react';
import { useFonts } from 'expo-font';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { FONT_MAP } from '../../shared/theme';
import {
  AccountCreationScreen,
  type AccountCreationScreenProps,
} from './AccountCreationScreen';

const INITIAL_METRICS = {
  frame: { height: 812, width: 375, x: 0, y: 0 },
  insets: { bottom: 34, left: 0, right: 0, top: 44 },
};

function AccountCreationStory(args: AccountCreationScreenProps) {
  const [fontsLoaded, fontError] = useFonts(FONT_MAP);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider initialMetrics={INITIAL_METRICS}>
      <View style={styles.stage}>
        <View style={styles.frame}>
          <AccountCreationScreen {...args} />
        </View>
      </View>
    </SafeAreaProvider>
  );
}

const meta = {
  title: 'Screens/AccountCreationScreen',
  component: AccountCreationScreen,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => <AccountCreationStory {...args} />,
} satisfies Meta<typeof AccountCreationScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Individual: Story = {
  args: {
    accountType: 'individual',
  },
};

export const Merchant: Story = {
  args: {
    accountType: 'merchant',
  },
};

export const IndividualFilled: Story = {
  args: {
    accountType: 'individual',
    initialValues: {
      email: 'tunde@example.com',
      password: 'password123',
    },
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
    paddingBottom: 34,
    paddingTop: 44,
    width: 375,
  },
});

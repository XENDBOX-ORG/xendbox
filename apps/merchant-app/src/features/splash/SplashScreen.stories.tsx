import type { Meta, StoryObj } from '@storybook/react';

import { SplashScreen } from './SplashScreen';

const meta = {
  title: 'Screens/SplashScreen',
  component: SplashScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof SplashScreen>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

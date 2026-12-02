import type { Meta, StoryObj } from '@storybook/react';
import { fn } from 'storybook/test';
import { View } from 'react-native';

import { Button } from './Button';

const meta = {
  title: 'Components/Button',
  component: Button,
  args: {
    label: 'Continue',
    onPress: fn(),
  },
  decorators: [
    (Story) => (
      <View style={{ padding: 16 }}>
        <Story />
      </View>
    ),
  ],
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

/** Primary call-to-action button. */
export const Primary: Story = {};

/** Secondary, outlined button for less prominent actions. */
export const Secondary: Story = {
  args: {
    variant: 'secondary',
  },
};

/** Button in its disabled state. */
export const Disabled: Story = {
  args: {
    disabled: true,
  },
};

/** Long label wrapping inside a constrained width. */
export const LongLabel: Story = {
  args: {
    label: 'Confirm and continue to the next step',
  },
  decorators: [
    (Story) => (
      <View style={{ padding: 16, width: 220 }}>
        <Story />
      </View>
    ),
  ],
};

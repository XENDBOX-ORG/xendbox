import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';

import { ORDER_STEPS } from '../../../features/orders/orderSteps';
import { Stepper } from './Stepper';

const meta = {
  title: 'Components/Stepper',
  component: Stepper,
  args: {
    steps: ORDER_STEPS,
    currentStep: 1,
  },
  decorators: [
    (Story) => (
      <View style={{ padding: 16, width: 375 }}>
        <Story />
      </View>
    ),
  ],
} satisfies Meta<typeof Stepper>;

export default meta;

type Story = StoryObj<typeof meta>;

/** First step in the order flow. */
export const FirstStep: Story = {};

/** Pickup details, with the first step completed. */
export const SecondStep: Story = {
  args: {
    currentStep: 2,
  },
};

/** Final step, with both previous steps completed. */
export const FinalStep: Story = {
  args: {
    currentStep: 3,
  },
};

import { Fragment } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import {
  colors,
  fonts,
  fontSize,
  lineHeight,
  spacing,
} from '../../theme';

export type StepperProps = {
  /** Ordered labels for each step. */
  steps: readonly string[];
  /** The 1-based index of the active step. */
  currentStep: number;
  /** Optional extra styles for the outer wrapper. */
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

const CIRCLE_SIZE = 26;
const EDGE_OFFSET = `${100 / 6}%`;

export function Stepper({
  steps,
  currentStep,
  style,
  testID = 'stepper',
}: StepperProps) {
  const lastStep = steps.length;
  const activeStep = Math.min(Math.max(currentStep, 1), lastStep);
  const progress =
    lastStep > 1 ? ((activeStep - 1) / (lastStep - 1)) * (100 - 100 / 3) : 0;

  return (
    <View
      accessibilityLabel="Order progress"
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 1, max: lastStep, now: activeStep }}
      style={[styles.root, style]}
      testID={testID}
    >
      <View style={styles.track} />
      <View style={[styles.trackProgress, { width: `${progress}%` }]} />

      <View style={styles.row}>
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isComplete = stepNumber < activeStep;
          const isActive = stepNumber === activeStep;
          const state = isComplete
            ? 'complete'
            : isActive
              ? 'active'
              : 'upcoming';

          return (
            <Fragment key={step}>
              <View
                accessibilityLabel={`Step ${stepNumber}, ${step}, ${state}`}
                style={styles.step}
                testID={`${testID}-step-${stepNumber}`}
              >
                <View
                  style={[
                    styles.circle,
                    isComplete && styles.circleComplete,
                    isActive && styles.circleActive,
                  ]}
                >
                  {isComplete ? (
                    <Text style={styles.check}>✓</Text>
                  ) : (
                    <Text
                      style={[
                        styles.number,
                        isActive && styles.numberActive,
                      ]}
                    >
                      {stepNumber}
                    </Text>
                  )}
                </View>
                <Text
                  numberOfLines={2}
                  style={[
                    styles.label,
                    isComplete && styles.labelComplete,
                    isActive && styles.labelActive,
                  ]}
                >
                  {step}
                </Text>
              </View>
            </Fragment>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'stretch',
    position: 'relative',
    width: '100%',
  },
  track: {
    backgroundColor: '#E6E0D6',
    height: 2,
    left: EDGE_OFFSET,
    position: 'absolute',
    right: EDGE_OFFSET,
    top: CIRCLE_SIZE / 2 - 1,
  },
  trackProgress: {
    backgroundColor: colors.brand,
    height: 2,
    left: EDGE_OFFSET,
    position: 'absolute',
    top: CIRCLE_SIZE / 2 - 1,
  },
  row: {
    flexDirection: 'row',
  },
  step: {
    alignItems: 'center',
    flex: 1,
    gap: spacing.xs + 2,
  },
  circle: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: '#E6E0D6',
    borderRadius: CIRCLE_SIZE / 2,
    borderWidth: 1,
    height: CIRCLE_SIZE,
    justifyContent: 'center',
    width: CIRCLE_SIZE,
    zIndex: 1,
  },
  circleActive: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  circleComplete: {
    backgroundColor: colors.brandTint,
    borderColor: colors.brand,
  },
  number: {
    color: colors.textMuted,
    fontFamily: fonts.semibold,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.sm,
  },
  numberActive: {
    color: colors.white,
  },
  check: {
    color: colors.brand,
    fontFamily: fonts.bold,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.base,
  },
  label: {
    color: colors.textMuted,
    fontFamily: fonts.regular,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.sm,
    textAlign: 'center',
  },
  labelComplete: {
    color: colors.text,
  },
  labelActive: {
    color: colors.text,
    fontFamily: fonts.semibold,
  },
});

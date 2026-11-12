import { useCallback, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { ChevronDownIcon } from '../../shared/components/Icons/ChevronDownIcon';
import { Screen } from '../../shared/components/Screen/Screen';
import { colors, fonts, fontSize, layout, lineHeight } from '../../shared/theme';

export type ValidateOtpScreenProps = {
  email: string;
  onBack?: () => void;
  onResend?: () => void;
  onSubmit?: (otp: string) => void;
};

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.6)',
  border: 'rgba(0, 0, 0, 0.6)',
} as const;

const OTP_LENGTH = 6;

export function ValidateOtpScreen({
  email,
  onBack,
  onResend,
  onSubmit,
}: ValidateOtpScreenProps) {
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [resendCountdown, setResendCountdown] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const startCountdown = useCallback(() => {
    setResendCountdown(30);
    const interval = setInterval(() => {
      setResendCountdown((current) => {
        if (current == null || current <= 1) {
          clearInterval(interval);
          return null;
        }
        return current - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = () => {
    const digits = otp.replace(/\D/g, '');
    if (digits.length !== OTP_LENGTH) {
      setError('Enter the six digit code.');
      return;
    }
    setSubmitting(true);
    onSubmit?.(digits);
  };

  const handleResend = () => {
    if (resendCountdown != null && resendCountdown > 0) return;
    setResendCountdown(null);
    setError(null);
    onResend?.();
    startCountdown();
  };

  return (
    <Screen edges={['top', 'left', 'right', 'bottom']} style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityLabel="Go back"
            accessibilityRole="button"
            hitSlop={12}
            onPress={onBack}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            testID="otp-back"
          >
            <View style={styles.backIconSlot}>
              <View style={styles.backIconRotated}>
                <ChevronDownIcon color={DESIGN.text} />
              </View>
            </View>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.heading}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>Validate OTP</Text>
            </View>

            <Text style={styles.fieldLabel}>Enter OTP</Text>

            <Text style={styles.instruction}>
              Enter the six digit code sent to your email
            </Text>

            <View style={styles.inputContainer}>
              <TextInput
                accessibilityLabel="OTP"
                autoCapitalize="characters"
                autoComplete="one-time-code"
                autoCorrect={false}
                blurOnSubmit={false}
                keyboardType="numeric"
                maxLength={OTP_LENGTH}
                onChangeText={(value) => {
                  setOtp(value);
                  setError(null);
                }}
                onSubmitEditing={handleSubmit}
                placeholder="••••••"
                placeholderTextColor={DESIGN.mutedText}
                returnKeyType="done"
                selectionColor={colors.brand}
                style={styles.otpInput}
                testID="otp-input"
                value={otp}
              />
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <View style={styles.resendRow}>
              {resendCountdown != null ? (
                <Text style={styles.resendCountdownText}>
                  Didn’t receive OTP? Resend in {resendCountdown}s
                </Text>
              ) : (
                <Pressable
                  accessibilityLabel="Resend OTP"
                  accessibilityRole="button"
                  onPress={handleResend}
                  style={styles.resendLink}
                  testID="otp-resend"
                >
                  <Text style={styles.resendText}>
                    Didn’t receive OTP? Resend
                  </Text>
                </Pressable>
              )}
            </View>

            <View style={styles.actions}>
              <HardShadowButton
                label="Validate OTP"
                loading={submitting}
                onPress={handleSubmit}
                testID="otp-submit"
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function HardShadowButton({
  label,
  loading = false,
  onPress,
  testID,
}: {
  label: string;
  loading?: boolean;
  onPress?: () => void;
  testID?: string;
}) {
  return (
    <View style={styles.buttonShadowWrap}>
      <View style={styles.buttonShadow} />
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        disabled={loading}
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          styles.buttonPrimary,
          pressed && styles.buttonPressed,
        ]}
        testID={testID}
      >
        <Text style={styles.buttonLabel}>{label}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.white,
  },
  flex: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 23,
  },
  backButton: {
    alignItems: 'flex-start',
    height: 15.7295,
    justifyContent: 'center',
    width: 15.7295,
  },
  backIconSlot: {
    alignItems: 'center',
    height: 15.7295,
    justifyContent: 'center',
    width: 9.07303,
  },
  backIconRotated: {
    transform: [{ rotate: '90deg' }],
  },
  pressed: {
    opacity: 0.6,
  },
  scrollContent: {
    alignItems: 'center',
    paddingBottom: 32,
    paddingHorizontal: 16,
    paddingTop: 23.3,
  },
  content: {
    gap: 16,
    maxWidth: layout.contentWidth,
    width: '100%',
  },
  heading: {
    gap: 8,
  },
  title: {
    color: colors.brand,
    fontFamily: fonts.bold,
    fontSize: fontSize.display,
    lineHeight: lineHeight.display,
  },
  subtitle: {
    color: DESIGN.text,
    fontFamily: fonts.medium,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
  },
  fieldLabel: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    textAlign: 'left',
    marginBottom: 4,
  },
  instruction: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    textAlign: 'left',
  },
  inputContainer: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 49,
    paddingHorizontal: 16,
    paddingVertical: 16,
    width: '100%',
  },
  otpInput: {
    color: DESIGN.text,
    fontFamily: fonts.bold,
    fontSize: 24,
    lineHeight: 29,
    flex: 1,
    textAlign: 'left',
  },
  errorText: {
    color: colors.danger,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  resendRow: {
    alignItems: 'flex-start',
    marginTop: 12,
    width: '100%',
  },
  resendCountdownText: {
    color: DESIGN.mutedText,
    fontFamily: fonts.regular,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    textAlign: 'left',
  },
  resendLink: {
    marginTop: 4,
  },
  resendText: {
    color: colors.brand,
    fontFamily: fonts.medium,
    fontSize: fontSize.base,
    lineHeight: lineHeight.base,
    textAlign: 'left',
  },
  actions: {
    gap: 12,
    marginTop: 24,
  },  buttonShadowWrap: {
    position: 'relative',
  },
  buttonShadow: {
    backgroundColor: DESIGN.text,
    borderRadius: 8,
    height: '100%',
    left: 4,
    position: 'absolute',
    top: 4,
    width: '100%',
  },
  button: {
    alignItems: 'center',
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    minHeight: 47,
    paddingHorizontal: 10,
    paddingVertical: 14,
    width: '100%',
  },
  buttonPrimary: {
    backgroundColor: colors.brand,
  },
  buttonPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  buttonLabel: {
    color: colors.white,
    fontFamily: fonts.semibold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
  },
});

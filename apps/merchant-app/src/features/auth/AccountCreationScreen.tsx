import { useRef, useState, type ReactNode } from 'react';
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

import { CheckboxIcon } from '../../shared/components/Icons/CheckboxIcon';
import { ChevronDownIcon } from '../../shared/components/Icons/ChevronDownIcon';
import { EyeIcon } from '../../shared/components/Icons/EyeIcon';
import { EyeOffIcon } from '../../shared/components/Icons/EyeOffIcon';
import { GoogleIcon } from '../../shared/components/Icons/GoogleIcon';
import { NigeriaFlagIcon } from '../../shared/components/Icons/NigeriaFlagIcon';
import { Screen } from '../../shared/components/Screen/Screen';
import { colors, fonts } from '../../shared/theme';

export type AccountType = 'individual' | 'merchant';

export type AccountCreationValues = {
  name: string;
  email: string;
  phone: string;
  password: string;
  acceptedTerms: boolean;
};

type AccountCreationField = keyof AccountCreationValues;

export type AccountCreationScreenProps = {
  accountType: AccountType;
  /** Prefills the form in Storybook or when restoring a draft. */
  initialValues?: Partial<
    Pick<AccountCreationValues, 'name' | 'email' | 'phone' | 'password'>
  >;
  /** Overrides the frame's default checkbox state. */
  initialAgreed?: boolean;
  onBack?: () => void;
  onGooglePress?: () => void;
  onLoginPress?: () => void;
  onOpenPrivacy?: () => void;
  onOpenTerms?: () => void;
  onSubmit?: (values: AccountCreationValues) => void;
};

type AccountConfig = {
  nameLabel: string;
  namePlaceholder: string;
  phonePlaceholder: string;
  googleVariant: 'outline' | 'solid';
  googleGap: number;
  defaultAgreed: boolean;
};

const ACCOUNT_CONFIG: Record<AccountType, AccountConfig> = {
  individual: {
    nameLabel: 'Name',
    namePlaceholder: 'Tunde Adeyemi',
    phonePlaceholder: '703 564 6829',
    googleVariant: 'outline',
    googleGap: 10,
    // Frame 6136:126 shows the checkbox in its checked state.
    defaultAgreed: true,
  },
  merchant: {
    nameLabel: 'Business Name',
    namePlaceholder: 'Minat Collections',
    phonePlaceholder: '913 498 6622',
    googleVariant: 'solid',
    googleGap: 8,
    // Frame 6150:53056 shows the checkbox in its unchecked state.
    defaultAgreed: false,
  },
};

const DESIGN = {
  text: '#000000',
  mutedText: 'rgba(0, 0, 0, 0.6)',
  border: 'rgba(0, 0, 0, 0.6)',
  contentWidth: 343,
  inputMinHeight: 49,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AccountCreationScreen({
  accountType,
  initialValues,
  initialAgreed,
  onBack,
  onGooglePress,
  onLoginPress,
  onOpenPrivacy,
  onOpenTerms,
  onSubmit,
}: AccountCreationScreenProps) {
  const config = ACCOUNT_CONFIG[accountType];

  const emailRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const [values, setValues] = useState<AccountCreationValues>({
    name: initialValues?.name ?? '',
    email: initialValues?.email ?? '',
    phone: initialValues?.phone ?? '',
    password: initialValues?.password ?? '',
    acceptedTerms: initialAgreed ?? config.defaultAgreed,
  });
  const [focusedField, setFocusedField] =
    useState<AccountCreationField | null>(null);
  const [errors, setErrors] = useState<
    Partial<Record<AccountCreationField, string>>
  >({});
  const [showPassword, setShowPassword] = useState(false);

  const updateField = (field: AccountCreationField, value: string | boolean) => {
    setValues((current) => ({ ...current, [field]: value }));

    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const clearError = (field: AccountCreationField) => {
    if (!errors[field]) return;
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = () => {
    const nextErrors: Partial<Record<AccountCreationField, string>> = {};

    if (!values.name.trim()) {
      nextErrors.name = `${config.nameLabel} is required.`;
    }

    if (!values.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!EMAIL_PATTERN.test(values.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!values.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    } else if (values.phone.replace(/\D/g, '').length < 7) {
      nextErrors.phone = 'Enter a valid phone number.';
    }

    if (!values.password) {
      nextErrors.password = 'Password is required.';
    } else if (values.password.length < 8) {
      nextErrors.password = 'Use at least 8 characters.';
    }

    if (!values.acceptedTerms) {
      nextErrors.acceptedTerms =
        'Please accept the Terms & Conditions and Privacy Policy.';
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      onSubmit?.(values);
    }
  };

  const inputBorderStyle = (
    field: AccountCreationField,
  ): object | undefined => {
    if (errors[field]) return styles.inputError;
    if (focusedField === field) return styles.inputFocused;
    return undefined;
  };

  return (
    <Screen
      edges={['top', 'left', 'right', 'bottom']}
      style={styles.screen}
    >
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
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
            testID="account-creation-back"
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
              <Text style={styles.subtitle}>Create new account here</Text>
            </View>

            <View style={styles.form}>
              <View style={styles.field}>
                <Text style={styles.label}>{config.nameLabel}</Text>
                <View style={[styles.inputContainer, inputBorderStyle('name')]}>
                  <TextInput
                    accessibilityLabel={config.nameLabel}
                    autoCapitalize="words"
                    autoComplete="name"
                    onBlur={() => setFocusedField(null)}
                    onChangeText={(value) => updateField('name', value)}
                    onFocus={() => setFocusedField('name')}
                    onSubmitEditing={() => emailRef.current?.focus()}
                    placeholder={config.namePlaceholder}
                    placeholderTextColor={DESIGN.text}
                    returnKeyType="next"
                    selectionColor={colors.brand}
                    style={styles.input}
                    testID="account-creation-name"
                    textContentType="name"
                    value={values.name}
                  />
                </View>
                {errors.name ? (
                  <Text style={styles.errorText}>{errors.name}</Text>
                ) : null}
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Email</Text>
                <View
                  style={[styles.inputContainer, inputBorderStyle('email')]}
                >
                  <TextInput
                    ref={emailRef}
                    accessibilityLabel="Email"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect={false}
                    keyboardType="email-address"
                    onBlur={() => setFocusedField(null)}
                    onChangeText={(value) => updateField('email', value)}
                    onFocus={() => setFocusedField('email')}
                    onSubmitEditing={() => phoneRef.current?.focus()}
                    placeholder="Your Email"
                    placeholderTextColor={DESIGN.mutedText}
                    returnKeyType="next"
                    selectionColor={colors.brand}
                    style={styles.input}
                    testID="account-creation-email"
                    textContentType="emailAddress"
                    value={values.email}
                  />
                </View>
                {errors.email ? (
                  <Text style={styles.errorText}>{errors.email}</Text>
                ) : null}
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Phone Number</Text>
                <View
                  style={[styles.phoneContainer, inputBorderStyle('phone')]}
                >
                  <View style={styles.countryCode}>
                    <NigeriaFlagIcon />
                    <Text style={styles.countryCodeText}>+234</Text>
                    <View style={styles.countryChevrons}>
                      <View style={styles.chevronFlipped}>
                        <ChevronDownIcon
                          color={DESIGN.text}
                          height={4.56569}
                          width={8.37712}
                        />
                      </View>
                      <ChevronDownIcon
                        color={DESIGN.text}
                        height={4.56569}
                        width={8.37712}
                      />
                    </View>
                  </View>

                  <TextInput
                    ref={phoneRef}
                    accessibilityLabel="Phone number"
                    autoComplete="tel"
                    keyboardType="phone-pad"
                    onBlur={() => setFocusedField(null)}
                    onChangeText={(value) => updateField('phone', value)}
                    onFocus={() => setFocusedField('phone')}
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    placeholder={config.phonePlaceholder}
                    placeholderTextColor={DESIGN.text}
                    returnKeyType="next"
                    selectionColor={colors.brand}
                    style={[styles.input, styles.phoneInput]}
                    testID="account-creation-phone"
                    textContentType="telephoneNumber"
                    value={values.phone}
                  />
                </View>
                {errors.phone ? (
                  <Text style={styles.errorText}>{errors.phone}</Text>
                ) : null}
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Password</Text>
                <View
                  style={[styles.passwordContainer, inputBorderStyle('password')]}
                >
                  <TextInput
                    ref={passwordRef}
                    accessibilityLabel="Password"
                    autoCapitalize="none"
                    autoComplete="new-password"
                    autoCorrect={false}
                    onBlur={() => setFocusedField(null)}
                    onChangeText={(value) => updateField('password', value)}
                    onFocus={() => setFocusedField('password')}
                    onSubmitEditing={handleSubmit}
                    placeholder="Create Password"
                    placeholderTextColor={DESIGN.mutedText}
                    returnKeyType="done"
                    secureTextEntry={!showPassword}
                    selectionColor={colors.brand}
                    style={[styles.input, styles.passwordInput]}
                    testID="account-creation-password"
                    textContentType="newPassword"
                    value={values.password}
                  />
                  <Pressable
                    accessibilityLabel={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    accessibilityRole="button"
                    hitSlop={8}
                    onPress={() => setShowPassword((visible) => !visible)}
                    style={({ pressed }) => [
                      styles.eyeButton,
                      pressed && styles.pressed,
                    ]}
                    testID="account-creation-password-toggle"
                  >
                    {showPassword ? <EyeIcon /> : <EyeOffIcon />}
                  </Pressable>
                </View>
                {errors.password ? (
                  <Text style={styles.errorText}>{errors.password}</Text>
                ) : null}
              </View>

              <View style={styles.terms}>
                <View style={styles.termsRow}>
                  <Pressable
                    accessibilityLabel="I agree to the Terms & Conditions and Privacy Policy"
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: values.acceptedTerms }}
                    aria-checked={values.acceptedTerms}
                    hitSlop={8}
                    onPress={() => {
                      updateField('acceptedTerms', !values.acceptedTerms);
                      clearError('acceptedTerms');
                    }}
                    style={({ pressed }) => [
                      styles.checkboxButton,
                      pressed && styles.pressed,
                    ]}
                    testID="account-creation-terms"
                  >
                    <CheckboxIcon checked={values.acceptedTerms} />
                  </Pressable>

                  <Text style={styles.termsText}>
                    I agree to the{' '}
                    <Text
                      onPress={onOpenTerms}
                      style={styles.link}
                      suppressHighlighting
                    >
                      Terms & Conditions
                    </Text>{' '}
                    and{' '}
                    <Text
                      onPress={onOpenPrivacy}
                      style={styles.link}
                      suppressHighlighting
                    >
                      Privacy Policy.
                    </Text>
                  </Text>
                </View>
                {errors.acceptedTerms ? (
                  <Text style={styles.errorText}>{errors.acceptedTerms}</Text>
                ) : null}
              </View>
            </View>

            <View style={styles.actions}>
              <HardShadowButton
                label="Create Account"
                onPress={handleSubmit}
                testID="account-creation-submit"
              />

              <Text style={styles.orContinue}>Or Continue with</Text>

              <HardShadowButton
                icon={
                  <GoogleIcon variant={config.googleVariant} />
                }
                iconGap={config.googleGap}
                label="Sign up with Google"
                onPress={onGooglePress}
                testID="account-creation-google"
                variant="secondary"
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Already have an account?{' '}
                <Text
                  onPress={onLoginPress}
                  style={styles.footerLink}
                  suppressHighlighting
                >
                  Log In
                </Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

type HardShadowButtonProps = {
  label: string;
  onPress?: () => void;
  icon?: ReactNode;
  iconGap?: number;
  variant?: 'primary' | 'secondary';
  testID?: string;
};

function HardShadowButton({
  label,
  onPress,
  icon,
  iconGap = 8,
  variant = 'primary',
  testID,
}: HardShadowButtonProps) {
  return (
    <View style={styles.buttonShadowWrap}>
      <View style={styles.buttonShadow} />
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [
          styles.button,
          variant === 'primary' ? styles.buttonPrimary : styles.buttonSecondary,
          pressed && styles.buttonPressed,
        ]}
        testID={testID}
      >
        {icon ? (
          <View style={[styles.buttonIcon, { marginRight: iconGap }]}>
            {icon}
          </View>
        ) : null}
        <Text
          style={[
            styles.buttonLabel,
            variant === 'primary'
              ? styles.buttonLabelPrimary
              : styles.buttonLabelSecondary,
          ]}
        >
          {label}
        </Text>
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
    gap: 24,
    maxWidth: DESIGN.contentWidth,
    width: '100%',
  },
  heading: {
    gap: 8,
  },
  title: {
    color: colors.brand,
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 39,
  },
  subtitle: {
    color: DESIGN.text,
    fontFamily: fonts.medium,
    fontSize: 16,
    lineHeight: 19,
  },
  form: {
    gap: 12,
  },
  field: {
    gap: 4,
  },
  label: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 17,
  },
  inputContainer: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: DESIGN.inputMinHeight,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  phoneContainer: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: DESIGN.inputMinHeight,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  passwordContainer: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: DESIGN.inputMinHeight,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  inputFocused: {
    borderColor: colors.brand,
  },
  inputError: {
    borderColor: colors.danger,
  },
  input: {
    color: DESIGN.text,
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 17,
    margin: 0,
    padding: 0,
  },
  phoneInput: {
    marginLeft: 16,
  },
  passwordInput: {
    marginRight: 10,
  },
  countryCode: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  countryCodeText: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 17,
    textAlign: 'center',
  },
  countryChevrons: {
    gap: 8,
    width: 8.37712,
  },
  chevronFlipped: {
    transform: [{ scaleY: -1 }],
  },
  eyeButton: {
    alignItems: 'center',
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  errorText: {
    color: colors.danger,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
  },
  terms: {
    gap: 4,
  },
  termsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  checkboxButton: {
    height: 20,
    width: 20,
  },
  termsText: {
    color: DESIGN.text,
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  link: {
    color: colors.brand,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  actions: {
    gap: 12,
  },
  buttonShadowWrap: {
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
  },
  buttonPrimary: {
    backgroundColor: colors.brand,
  },
  buttonSecondary: {
    backgroundColor: colors.white,
    borderColor: DESIGN.text,
    borderWidth: 1,
  },
  buttonPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  buttonLabel: {
    fontFamily: fonts.semibold,
    fontSize: 16,
    lineHeight: 19,
  },
  buttonLabelPrimary: {
    color: colors.white,
  },
  buttonLabelSecondary: {
    color: DESIGN.text,
  },
  buttonIcon: {
    alignItems: 'center',
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  orContinue: {
    color: DESIGN.text,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 15,
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    color: DESIGN.text,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 17,
    textAlign: 'center',
  },
  footerLink: {
    color: colors.brand,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 17,
  },
});

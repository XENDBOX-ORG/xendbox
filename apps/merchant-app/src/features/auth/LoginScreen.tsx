import { useRef, useState, type ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { ChevronDownIcon } from "../../shared/components/Icons/ChevronDownIcon";
import { EyeIcon } from "../../shared/components/Icons/EyeIcon";
import { EyeOffIcon } from "../../shared/components/Icons/EyeOffIcon";
import { Screen } from "../../shared/components/Screen/Screen";
import { colors, fonts } from "../../shared/theme";

export type LoginScreenProps = {
  onBack?: () => void;
  onForgotPassword?: () => void;
  onSignUpPress?: () => void;
  onSubmit?: (values: { email: string; password: string }) => void;
};

const DESIGN = {
  text: "#000000",
  mutedText: "rgba(0, 0, 0, 0.6)",
  border: "rgba(0, 0, 0, 0.6)",
  contentWidth: 343,
  inputMinHeight: 49,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginScreen({
  onBack,
  onForgotPassword,
  onSignUpPress,
  onSubmit,
}: LoginScreenProps) {
  const emailRef = useRef<TextInput>(null);
  const passwordRef = useRef<TextInput>(null);

  const [values, setValues] = useState({ email: "", password: "" });
  const [focusedField, setFocusedField] = useState<"email" | "password" | null>(
    null,
  );
  const [errors, setErrors] = useState<
    Partial<Record<"email" | "password", string>>
  >({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field: "email" | "password", value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const clearError = (field: "email" | "password") => {
    if (!errors[field]) return;
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = () => {
    const nextErrors: Partial<Record<"email" | "password", string>> = {};

    if (!values.email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_PATTERN.test(values.email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!values.password) {
      nextErrors.password = "Password is required.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length === 0) {
      setSubmitting(true);
      onSubmit?.({ email: values.email.trim(), password: values.password });
    }
  };

  const inputBorderStyle = (field: "email" | "password") => {
    if (errors[field]) return styles.inputError;
    if (focusedField === field) return styles.inputFocused;
    return undefined;
  };

  return (
    <Screen edges={["top", "left", "right", "bottom"]} style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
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
            testID="login-back"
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
              <Text style={styles.title}>Log In</Text>
              <Text style={styles.subtitle}>Welcome back</Text>
            </View>

            <View style={styles.form}>
              <View style={styles.field}>
                <Text style={styles.label}>Email</Text>
                <View
                  style={[styles.inputContainer, inputBorderStyle("email")]}
                >
                  <TextInput
                    ref={emailRef}
                    accessibilityLabel="Email"
                    autoCapitalize="none"
                    autoComplete="email"
                    autoCorrect={false}
                    keyboardType="email-address"
                    onBlur={() => setFocusedField(null)}
                    onChangeText={(value) => updateField("email", value)}
                    onFocus={() => setFocusedField("email")}
                    onSubmitEditing={() => passwordRef.current?.focus()}
                    placeholder="Full Your Email"
                    placeholderTextColor={DESIGN.mutedText}
                    returnKeyType="next"
                    selectionColor={colors.brand}
                    style={styles.input}
                    testID="login-email"
                    textContentType="emailAddress"
                    value={values.email}
                  />
                </View>
                {errors.email ? (
                  <Text style={styles.errorText}>{errors.email}</Text>
                ) : null}
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Password</Text>
                <View
                  style={[
                    styles.passwordContainer,
                    inputBorderStyle("password"),
                  ]}
                >
                  <TextInput
                    ref={passwordRef}
                    accessibilityLabel="Password"
                    autoCapitalize="none"
                    autoComplete="current-password"
                    autoCorrect={false}
                    onBlur={() => setFocusedField(null)}
                    onChangeText={(value) => updateField("password", value)}
                    onFocus={() => setFocusedField("password")}
                    onSubmitEditing={handleSubmit}
                    placeholder="Enter Password"
                    placeholderTextColor={DESIGN.mutedText}
                    returnKeyType="done"
                    secureTextEntry={!showPassword}
                    selectionColor={colors.brand}
                    style={[styles.input, styles.passwordInput]}
                    testID="login-password"
                    textContentType="password"
                    value={values.password}
                  />
                  <Pressable
                    accessibilityLabel={
                      showPassword ? "Hide password" : "Show password"
                    }
                    accessibilityRole="button"
                    hitSlop={8}
                    onPress={() => setShowPassword((visible) => !visible)}
                    style={({ pressed }) => [
                      styles.eyeButton,
                      pressed && styles.pressed,
                    ]}
                    testID="login-password-toggle"
                  >
                    {showPassword ? <EyeIcon /> : <EyeOffIcon />}
                  </Pressable>
                </View>
                {errors.password ? (
                  <Text style={styles.errorText}>{errors.password}</Text>
                ) : null}
              </View>

              <Pressable
                accessibilityLabel="Forgot password"
                accessibilityRole="button"
                onPress={onForgotPassword}
                style={styles.forgotPassword}
                testID="login-forgot-password"
              >
                <Text style={styles.forgotPasswordText}>
                  Forgot Password? Reset It
                </Text>
              </Pressable>
            </View>

            <View style={styles.actions}>
              <HardShadowButton
                label="Log In"
                loading={submitting}
                onPress={handleSubmit}
                testID="login-submit"
              />
            </View>

            <View style={styles.footer}>
              <Text style={styles.footerText}>
                Don’t have an account ?{" "}
                <Text
                  onPress={onSignUpPress}
                  style={styles.footerLink}
                  suppressHighlighting
                >
                  Sign Up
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
  loading?: boolean;
  onPress?: () => void;
  testID?: string;
};

function HardShadowButton({
  label,
  loading = false,
  onPress,
  testID,
}: HardShadowButtonProps) {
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
    alignItems: "flex-start",
    height: 15.7295,
    justifyContent: "center",
    width: 15.7295,
  },
  backIconSlot: {
    alignItems: "center",
    height: 15.7295,
    justifyContent: "center",
    width: 9.07303,
  },
  backIconRotated: {
    transform: [{ rotate: "90deg" }],
  },
  pressed: {
    opacity: 0.6,
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: 32,
    paddingHorizontal: 16,
    paddingTop: 23.3,
  },
  content: {
    gap: 24,
    maxWidth: DESIGN.contentWidth,
    width: "100%",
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
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    minHeight: DESIGN.inputMinHeight,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  passwordContainer: {
    alignItems: "center",
    backgroundColor: colors.white,
    borderColor: DESIGN.border,
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: "row",
    justifyContent: "space-between",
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
  passwordInput: {
    marginRight: 10,
  },
  eyeButton: {
    alignItems: "center",
    height: 24,
    justifyContent: "center",
    width: 24,
  },
  errorText: {
    color: colors.danger,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 16,
  },
  forgotPassword: {
    alignSelf: "flex-end",
  },
  forgotPasswordText: {
    color: colors.brand,
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  actions: {
    gap: 12,
  },
  buttonShadowWrap: {
    position: "relative",
  },
  buttonShadow: {
    backgroundColor: DESIGN.text,
    borderRadius: 8,
    height: "100%",
    left: 4,
    position: "absolute",
    top: 4,
    width: "100%",
  },
  button: {
    alignItems: "center",
    borderRadius: 8,
    flexDirection: "row",
    justifyContent: "center",
    minHeight: 47,
    paddingHorizontal: 10,
    paddingVertical: 14,
    width: "100%",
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
    fontSize: 16,
    lineHeight: 19,
  },
  footer: {
    alignItems: "center",
  },
  footerText: {
    color: DESIGN.text,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 17,
    textAlign: "center",
  },
  footerLink: {
    color: colors.brand,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 17,
  },
});

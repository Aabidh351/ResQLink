
import { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Animated,
} from "react-native";
import { router } from "expo-router";

import AuthLayout from "../components/auth/AuthLayout";
import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";

// Fill in your demo account credentials.
const DEMO_ACCOUNTS = [
  {
    role: "Admin",
    icon: "🛡️",
    email: "admin@ali.com",
    password: "Aa12345678",
  },
  {
    role: "Organization",
    icon: "🏢",
    email: "empower@org.com",
    password: "Eo12345678",
  },
  {
    role: "Volunteer",
    icon: "🤝",
    email: "amir@ali.com",
    password: "Aa12345678",
  },
  {
    role: "Citizen",
    icon: "👤",
    email: "member@ali.com",
    password: "Ma12345678",
  },
];

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [quickLoginOpen, setQuickLoginOpen] = useState(false);
  const [quickLoginRole, setQuickLoginRole] = useState("");

  const animation = useRef(new Animated.Value(0)).current;

  const toggleQuickLogin = () => {
    const opening = !quickLoginOpen;
    setQuickLoginOpen(opening);

    Animated.spring(animation, {
      toValue: opening ? 1 : 0,
      useNativeDriver: true,
      friction: 7,
      tension: 60,
    }).start();
  };

  const handleSignIn = async () => {
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail || !password) {
      Alert.alert("Missing information", "Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const { error } = await authClient.signIn.email({
        email: trimmedEmail,
        password,
      });

      if (error) {
        Alert.alert("Login failed", error.message);
        return;
      }

      router.replace("/home");
    } catch {
      Alert.alert(
        "Something went wrong",
        "Unable to sign in. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (
    account: (typeof DEMO_ACCOUNTS)[number]
  ) => {
    if (
      account.email.includes("_EMAIL") ||
      account.password.includes("_PASSWORD")
    ) {
      Alert.alert(
        "Missing credentials",
        `Please add the ${account.role} demo account credentials first.`
      );
      return;
    }

    try {
      setLoading(true);
      setQuickLoginRole(account.role);

      const { error } = await authClient.signIn.email({
        email: account.email.trim().toLowerCase(),
        password: account.password,
      });

      if (error) {
        Alert.alert("Quick login failed", error.message);
        return;
      }

      router.replace("/home");
    } catch {
      Alert.alert(
        "Something went wrong",
        "Unable to sign in with this demo account."
      );
    } finally {
      setLoading(false);
      setQuickLoginRole("");
    }
  };

  const menuOpacity = animation;
  const menuTranslate = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [-12, 0],
  });

  return (
    <AuthLayout
      mode="sign-in"
      title="Welcome back"
      description="Sign in to stay connected with your community."
    >
      {/* Developer Quick Login */}
      {__DEV__ && (
        <View style={styles.quickLoginContainer}>
          <Pressable
            onPress={toggleQuickLogin}
            style={styles.developerButton}
            disabled={loading}
          >
            <Text style={styles.developerIcon}>
              {quickLoginOpen ? "✕" : "⚡"}
            </Text>
          </Pressable>

          {quickLoginOpen && (
            <Animated.View
              style={[
                styles.quickLoginMenu,
                {
                  opacity: menuOpacity,
                  transform: [{ translateY: menuTranslate }],
                },
              ]}
            >
              <Text style={styles.menuHeading}>QUICK LOGIN</Text>
              <Text style={styles.menuSubtitle}>
                Choose a demo account
              </Text>

              {DEMO_ACCOUNTS.map((account) => (
                <Pressable
                  key={account.role}
                  style={({ pressed }) => [
                    styles.roleButton,
                    pressed && styles.roleButtonPressed,
                  ]}
                  onPress={() => handleQuickLogin(account)}
                  disabled={loading}
                >
                  <Text style={styles.roleIcon}>{account.icon}</Text>
                  <Text style={styles.roleText}>
                    {account.role}
                  </Text>
                  <Text style={styles.roleArrow}>›</Text>
                </Pressable>
              ))}

              {loading && (
                <View style={styles.quickLoading}>
                  <ActivityIndicator color={COLORS.primary} />
                  <Text style={styles.quickLoadingText}>
                    Signing in as {quickLoginRole}...
                  </Text>
                </View>
              )}
            </Animated.View>
          )}
        </View>
      )}

      {/* Normal Login Form */}
      <View style={styles.form}>
        <Text style={styles.label}>EMAIL ADDRESS</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your email"
          placeholderTextColor={COLORS.muted}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <Text style={styles.label}>PASSWORD</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter your password"
          placeholderTextColor={COLORS.muted}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && styles.buttonPressed,
            loading && styles.buttonDisabled,
          ]}
          onPress={handleSignIn}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.onPrimary} />
          ) : (
            <Text style={styles.buttonText}>SIGN IN</Text>
          )}
        </Pressable>
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  form: {
    width: "100%",
  },
  quickLoginContainer: {
    position: "absolute",
    top: -100,
    right: 0,
    zIndex: 10,
    alignItems: "flex-end",
  },
  developerButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
  },
  developerIcon: {
    color: COLORS.onPrimary,
    fontSize: 20,
  },
  quickLoginMenu: {
    width: 230,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginTop: SPACING.sm,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  menuHeading: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    letterSpacing: 1,
    color: COLORS.primary,
  },
  menuSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 3,
    marginBottom: SPACING.sm,
  },
  roleButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
    marginTop: SPACING.xs,
  },
  roleButtonPressed: {
    opacity: 0.65,
  },
  roleIcon: {
    fontSize: 17,
    marginRight: SPACING.sm,
  },
  roleText: {
    flex: 1,
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.text,
  },
  roleArrow: {
    fontSize: 22,
    color: COLORS.muted,
  },
  quickLoading: {
    alignItems: "center",
    marginTop: SPACING.md,
  },
  quickLoadingText: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },
  label: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  input: {
    height: 52,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.lg,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: SPACING.lg,
    elevation: 2,
    shadowColor: "#514B3F",
    shadowOffset: { width: 2, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
  },
  button: {
    height: 54,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
    marginTop: SPACING.sm,
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    letterSpacing: 1.5,
    color: COLORS.onPrimary,
  },
});


import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

export default function EditProfileScreen() {
  const { data: session } = authClient.useSession();

  const [name, setName] = useState(session?.user.name || "");
  const [phone, setPhone] = useState(session?.user.phone || "");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Required", "Please enter your full name.");
      return;
    }

    if (phone.trim() && !/^\+?[0-9\s-]{7,20}$/.test(phone.trim())) {
      Alert.alert("Invalid phone", "Please enter a valid phone number.");
      return;
    }

    try {
      setLoading(true);

      const { error } = await authClient.updateUser({
        name: name.trim(),
        phone: phone.trim(),
      });

      if (error) {
        Alert.alert("Update failed", error.message);
        return;
      }

      Alert.alert(
        "Success",
        "Your profile has been updated.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch {
      Alert.alert(
        "Error",
        "Unable to update your profile. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.heading}>Edit Profile</Text>

          <Text style={styles.subtitle}>
            Update your personal information
          </Text>

          <View style={styles.formCard}>
            <Text style={styles.label}>Full Name</Text>

            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Enter your full name"
              placeholderTextColor={COLORS.muted}
              style={styles.input}
              autoCapitalize="words"
            />

            <Text style={styles.label}>Phone Number</Text>

            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Enter your phone number"
              placeholderTextColor={COLORS.muted}
              style={styles.input}
              keyboardType="phone-pad"
            />

            <Text style={styles.note}>
              Your email address and account role cannot be changed here.
            </Text>
          </View>

          <Button
            title="Save Changes"
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            style={styles.saveButton}
          />

          <Button
            title="Cancel"
            variant="outline"
            onPress={() => router.back()}
            style={styles.cancelButton}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 36,
    color: COLORS.primary,
  },

  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: SPACING.xs,
    marginBottom: SPACING.lg,
  },

  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  label: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.text,
    marginBottom: SPACING.sm,
    marginTop: SPACING.md,
  },

  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    minHeight: 54,
    paddingHorizontal: SPACING.md,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
  },

  note: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 18,
    color: COLORS.muted,
    marginTop: SPACING.lg,
  },

  saveButton: {
    marginTop: SPACING.xl,
  },

  cancelButton: {
    marginTop: SPACING.md,
  },
});

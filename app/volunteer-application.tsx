
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

export default function VolunteerApplicationScreen() {
  const { editId } = useLocalSearchParams<{ editId?: string }>();

  const [form, setForm] = useState({
    phone: "",
    skills: "",
    availability: "",
    experience: "",
    motivation: "",
  });

  const [loading, setLoading] = useState(false);

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const renderField = (
    label: string,
    field: keyof typeof form,
    placeholder: string,
    multiline = false,
    required = true
  ) => (
    <View style={styles.field}>
      <Text style={styles.label}>
        {label}
        {required ? " *" : " (Optional)"}
      </Text>

      <TextInput
        value={form[field]}
        onChangeText={(value) => updateField(field, value)}
        placeholder={placeholder}
        placeholderTextColor={COLORS.muted}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        style={[
          styles.input,
          multiline && styles.multilineInput,
        ]}
      />
    </View>
  );

  useEffect(() => {
    const loadApplication = async () => {
      if (!editId) return;

      try {
        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          throw new Error("Unable to authenticate your request.");
        }

        const response = await fetch(
          `${process.env.EXPO_PUBLIC_API_URL}/api/volunteer-applications/mine`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load application.");
        }

        if (data?.id !== editId || data.status !== "pending") {
          Alert.alert(
            "Unavailable",
            "This application can no longer be edited."
          );
          router.back();
          return;
        }

        setForm({
          phone: data.phone || "",
          skills: data.skills || "",
          availability: data.availability || "",
          experience: data.experience || "",
          motivation: data.motivation || "",
        });
      } catch (error) {
        Alert.alert(
          "Error",
          error instanceof Error
            ? error.message
            : "Unable to load application."
        );
      }
    };

    loadApplication();
  }, [editId]);

  const submitApplication = async () => {
    if (
      !form.phone.trim() ||
      !form.skills.trim() ||
      !form.availability.trim() ||
      !form.motivation.trim()
    ) {
      Alert.alert(
        "Missing Information",
        "Please complete all required fields."
      );
      return;
    }

    setLoading(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Unable to authenticate your request.");
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/volunteer-applications${editId ? `/${editId}` : ""}`,
        {
          method: editId ? "PATCH" : "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit application.");
      }

      Alert.alert(
        editId ? "Application Updated" : "Application Submitted",
        editId
          ? "Your volunteer application has been updated successfully."
          : "Your volunteer application has been submitted successfully. An administrator will review it.",
        [
          {
            text: "Continue",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Submission Failed",
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>JOIN OUR RELIEF NETWORK</Text>

          <Text style={styles.title}>
            {editId ? "Edit Application" : "Become a Volunteer"}
          </Text>

          <Text style={styles.subtitle}>
            Tell us about your skills and availability. Our administration
            team will review your application before granting volunteer access.
          </Text>
        </View>

        <View style={styles.notice}>
          <Ionicons
            name="information-circle-outline"
            size={21}
            color={COLORS.primary}
          />

          <Text style={styles.noticeText}>
            Your account will remain a citizen account until your volunteer
            application is approved.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Contact Information</Text>

          {renderField(
            "Phone Number",
            "phone",
            "Enter your contact phone number"
          )}

          <View style={styles.separator} />

          <Text style={styles.sectionTitle}>Volunteer Information</Text>

          {renderField(
            "Skills",
            "skills",
            "e.g. First aid, driving, cooking, communication...",
            true
          )}

          {renderField(
            "Availability",
            "availability",
            "e.g. Weekends, weekdays, mornings, emergency calls...",
            true
          )}

          {renderField(
            "Previous Experience",
            "experience",
            "Describe any previous volunteering or relevant experience...",
            true,
            false
          )}

          <View style={styles.separator} />

          <Text style={styles.sectionTitle}>Your Motivation</Text>

          {renderField(
            "Why do you want to volunteer?",
            "motivation",
            "Tell us why you want to help people through ResQLink...",
            true
          )}
        </View>

        <View style={styles.footer}>
          <Button
            title={
              loading
                ? editId
                  ? "Saving..."
                  : "Submitting..."
                : editId
                  ? "Save Changes"
                  : "Submit Application"
            }
            onPress={submitApplication}
            loading={loading}
            disabled={loading}
          />

          <Text style={styles.footerNote}>
            Fields marked with * are required.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING["2xl"],
  },
  header: {
    marginBottom: SPACING.lg,
  },
  eyebrow: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 2,
    color: COLORS.accent,
    marginBottom: SPACING.sm,
  },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 34,
    color: COLORS.primary,
    lineHeight: 40,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 21,
    marginTop: SPACING.sm,
  },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.md,
    backgroundColor: "#E8EFED",
    borderRadius: RADIUS.md,
    marginBottom: SPACING.lg,
  },
  noticeText: {
    flex: 1,
    marginLeft: SPACING.sm,
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.primary,
    lineHeight: 18,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 23,
    color: COLORS.primary,
    marginBottom: SPACING.md,
  },
  field: {
    marginBottom: SPACING.md,
  },
  label: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  multilineInput: {
    minHeight: 105,
    paddingTop: SPACING.md,
  },
  separator: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.lg,
  },
  footer: {
    marginTop: SPACING.lg,
  },
  footerNote: {
    textAlign: "center",
    marginTop: SPACING.md,
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
  },
});

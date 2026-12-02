
import { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams  } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";
import { useEffect } from "react";

export default function OrganizationApplicationScreen() {
    
  const { editId } = useLocalSearchParams<{ editId?: string }>();
  const [form, setForm] = useState({
    organizationName: "",
    organizationType: "",
    registrationNumber: "",
    contactPerson: "",
    contactPhone: "",
    address: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const submitApplication = async () => {
    if (
      !form.organizationName.trim() ||
      !form.organizationType.trim() ||
      !form.contactPerson.trim() ||
      !form.contactPhone.trim() ||
      !form.address.trim() ||
      !form.description.trim()
    ) {
      Alert.alert("Missing Information", "Please complete all required fields.");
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
        `${process.env.EXPO_PUBLIC_API_URL}/api/organization-applications${editId ? `/${editId}` : ""}`,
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
  ? "Your organization application has been updated successfully."
  : "Your organization application has been submitted successfully. An administrator will review it.",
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
  if (!editId) return;

  const loadApplication = async () => {
    try {
      const tokenResult = await authClient.token();
const token = tokenResult.data?.token;

if (!token) {
  throw new Error("Unable to authenticate your request.");
}

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/organization-applications/mine`,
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
        Alert.alert("Unavailable", "This application can no longer be edited.");
        router.back();
        return;
      }

      setForm({
  organizationName: data.organizationName || "",
  organizationType: data.organizationType || "",
  registrationNumber: data.registrationNumber || "",
  contactPerson: data.contactPerson || "",
  contactPhone: data.contactPhone || "",
  address: data.address || "",
  description: data.description || "",
});
    } catch (error) {
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Unable to load application."
      );
    }
  };

  loadApplication();
}, [editId]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>JOIN OUR RELIEF NETWORK</Text>
          <Text style={styles.title}>
  {editId ? "Edit Application" : "Become a Relief Organization"}
</Text>
<Text style={styles.subtitle}>
            Tell us about your organization. Our administration team will
            review your application before granting organization access.
          </Text>
        </View>

        <View style={styles.notice}>
          <Ionicons
            name="information-circle-outline"
            size={21}
            color={COLORS.primary}
          />
          <Text style={styles.noticeText}>
            Your account will remain a citizen account until your application
            is approved.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Organization Information</Text>

          {renderField(
            "Organization Name",
            "organizationName",
            "Enter organization name"
          )}

          {renderField(
            "Organization Type",
            "organizationType",
            "e.g. NGO, Charity, Volunteer Group"
          )}

          {renderField(
            "Registration Number",
            "registrationNumber",
            "Enter registration number",
            false,
            false
          )}

          <View style={styles.separator} />

          <Text style={styles.sectionTitle}>Contact Information</Text>

          {renderField(
            "Contact Person",
            "contactPerson",
            "Person responsible for the organization"
          )}

          {renderField(
            "Contact Phone",
            "contactPhone",
            "Enter contact phone number"
          )}

          {renderField(
            "Organization Address",
            "address",
            "Enter full organization address",
            true
          )}

          <View style={styles.separator} />

          <Text style={styles.sectionTitle}>About the Organization</Text>

          {renderField(
            "Description",
            "description",
            "Describe your organization's mission, activities and relief work...",
            true
          )}
        </View>

        <View style={styles.footer}>
          <Button
            title={
  loading
    ? editId ? "Saving..." : "Submitting..."
    : editId ? "Save Changes" : "Submit Application"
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

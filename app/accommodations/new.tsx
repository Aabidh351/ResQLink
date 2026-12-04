
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { shelters } from "../../app/shelters";

import {
  COLORS,
  FONTS,
  SPACING,
  RADIUS,
} from "../../constants/theme";

export default function NewAccommodationScreen() {
  const params = useLocalSearchParams();

  const shelterId =
    typeof params.shelterId === "string"
      ? params.shelterId
      : "";

  const shelter = shelters.find(
    (item) => item.id === shelterId
  );

  const [peopleCount, setPeopleCount] = useState("1");
  const [phone, setPhone] = useState("");
  const [requirements, setRequirements] = useState("");

  const [error, setError] = useState("");
  const [validationMessage, setValidationMessage] = useState("");

  const availableBeds = shelter
    ? shelter.capacity - shelter.occupied
    : 0;

  const handleSubmit = () => {
    setError("");
    setValidationMessage("");

    if (!shelter) {
      setError("Please select a valid shelter.");
      return;
    }

    if (availableBeds <= 0) {
      setError("This shelter currently has no available beds.");
      return;
    }

    const count = Number(peopleCount);

    if (
      !Number.isInteger(count) ||
      count < 1
    ) {
      setError("Enter a valid number of people.");
      return;
    }

    if (count > availableBeds) {
      setError(
        `Only ${availableBeds} beds are available in this demo record.`
      );
      return;
    }

    const phoneDigits = phone.replace(/\D/g, "");

    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      setError("Please enter a valid contact number.");
      return;
    }

    // Frontend-only validation.
    // Connect the actual accommodation API later.
    setValidationMessage(
      "Your information is valid. No accommodation has been booked yet because the backend API is not connected."
    );
  };

  if (!shelter) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.heading}>
            Shelter Not Found
          </Text>

          <Text style={styles.subtitle}>
            Please select a shelter before requesting accommodation.
          </Text>

          <Pressable
            onPress={() => router.replace("/shelters")}
            style={styles.submitButton}
          >
            <Text style={styles.submitText}>
              Browse Shelters
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={styles.backText}>
              ← Back
            </Text>
          </Pressable>

          <Text style={styles.eyebrow}>
            SHELTER ACCOMMODATION
          </Text>

          <Text style={styles.heading}>
            Request a Safe Place
          </Text>

          <Text style={styles.subtitle}>
            Provide your accommodation details so the
            shelter manager can review your request.
          </Text>

          {/* Selected Shelter */}
          <View style={styles.shelterCard}>
            <Text style={styles.cardLabel}>
              SELECTED SHELTER
            </Text>

            <Text style={styles.shelterName}>
              {shelter.name}
            </Text>

            <Text style={styles.shelterAddress}>
              {shelter.address}
            </Text>

            <Text style={styles.availableText}>
              {availableBeds} beds available in demo data
            </Text>
          </View>

          {/* Form */}
          <View style={styles.formCard}>
            <Text style={styles.label}>
              Number of People *
            </Text>

            <TextInput
              value={peopleCount}
              onChangeText={setPeopleCount}
              keyboardType="number-pad"
              placeholder="Enter number of people"
              placeholderTextColor={COLORS.muted}
              style={styles.input}
            />

            <Text style={styles.helperText}>
              Include yourself and all family members who
              need accommodation.
            </Text>

            <Text style={styles.label}>
              Contact Number *
            </Text>

            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="Enter your phone number"
              placeholderTextColor={COLORS.muted}
              style={styles.input}
            />

            <Text style={styles.label}>
              Additional Requirements
            </Text>

            <TextInput
              value={requirements}
              onChangeText={setRequirements}
              multiline
              textAlignVertical="top"
              placeholder="Mention medical needs, children, elderly people or other special requirements..."
              placeholderTextColor={COLORS.muted}
              style={[styles.input, styles.textArea]}
              maxLength={500}
            />

            <Text style={styles.characterCount}>
              {requirements.length}/500 characters
            </Text>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>
                  {error}
                </Text>
              </View>
            ) : null}

            {validationMessage ? (
              <View style={styles.successBox}>
                <Text style={styles.successText}>
                  {validationMessage}
                </Text>
              </View>
            ) : null}

            <Pressable
              onPress={handleSubmit}
              style={({ pressed }) => [
                styles.submitButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.submitText}>
                Validate Accommodation Request →
              </Text>
            </Pressable>

            <Text style={styles.disclaimer}>
              This is currently a frontend demonstration.
              Submitting this form does not reserve a bed.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  backButton: {
    alignSelf: "flex-start",
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.lg,
  },

  backText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.primary,
  },

  eyebrow: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.accent,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 34,
    color: COLORS.primary,
    marginTop: SPACING.sm,
  },

  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.muted,
    marginTop: SPACING.sm,
  },

  shelterCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginTop: SPACING.lg,
  },

  cardLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1,
    color: COLORS.onPrimary,
  },

  shelterName: {
    fontFamily: FONTS.heading,
    fontSize: 23,
    color: COLORS.white,
    marginTop: SPACING.sm,
  },

  shelterAddress: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.onPrimary,
    marginTop: SPACING.xs,
  },

  availableText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: "#E5D29C",
    marginTop: SPACING.md,
  },

  formCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.lg,
  },

  label: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.text,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },

  input: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
  },

  textArea: {
    minHeight: 110,
    paddingTop: SPACING.md,
  },

  helperText: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    lineHeight: 17,
    marginTop: SPACING.sm,
  },

  characterCount: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    textAlign: "right",
    marginTop: SPACING.xs,
  },

  errorBox: {
    backgroundColor: "#FCE8E5",
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginTop: SPACING.md,
  },

  errorText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.critical,
    lineHeight: 18,
  },

  successBox: {
    backgroundColor: "#E4F0E7",
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginTop: SPACING.md,
  },

  successText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.success,
    lineHeight: 18,
  },

  submitButton: {
    backgroundColor: COLORS.primary,
    minHeight: 54,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.lg,
  },

  submitText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.onPrimary,
  },

  pressed: {
    opacity: 0.8,
  },

  disclaimer: {
    fontFamily: FONTS.body,
    fontSize: 10,
    lineHeight: 16,
    textAlign: "center",
    color: COLORS.muted,
    marginTop: SPACING.md,
  },

  errorContainer: {
    flex: 1,
    justifyContent: "center",
    padding: SPACING.lg,
  },
});

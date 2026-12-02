
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

export default function AddShelterScreen() {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [totalCapacity, setTotalCapacity] = useState("");

  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (
      !name.trim() ||
      !address.trim() ||
      !latitude.trim() ||
      !longitude.trim() ||
      !totalCapacity.trim()
    ) {
      Alert.alert("Missing information", "Please fill in all fields.");
      return;
    }

    const lat = Number(latitude);
    const lng = Number(longitude);
    const capacity = Number(totalCapacity);

    if (
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90 ||
      !Number.isFinite(lng) ||
      lng < -180 ||
      lng > 180
    ) {
      Alert.alert("Invalid location", "Please enter valid latitude and longitude values.");
      return;
    }

    if (!Number.isInteger(capacity) || capacity <= 0) {
      Alert.alert("Invalid capacity", "Capacity must be a positive whole number.");
      return;
    }

    try {
      setLoading(true);

      const { data: tokenData, error: tokenError } =
        await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Unable to authenticate your request.");
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/shelters`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenData.token}`,
          },
          body: JSON.stringify({
            name: name.trim(),
            address: address.trim(),
            latitude: lat,
            longitude: lng,
            totalCapacity: capacity,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to register shelter.");
      }

      Alert.alert(
        "Shelter submitted",
        "Your shelter has been submitted for administrator verification.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Submission failed",
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.keyboard}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <Text style={styles.eyebrow}>SHELTER MANAGEMENT</Text>
          <Text style={styles.heading}>Add a Shelter</Text>

          <Text style={styles.description}>
            Register a shelter so people in need can find available accommodation.
          </Text>

          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>Shelter Information</Text>

            <Text style={styles.label}>Shelter Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter shelter name"
              placeholderTextColor={COLORS.muted}
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>Full Address</Text>
            <TextInput
              style={[styles.input, styles.multilineInput]}
              placeholder="Enter complete shelter address"
              placeholderTextColor={COLORS.muted}
              value={address}
              onChangeText={setAddress}
              multiline
              textAlignVertical="top"
            />

            <Text style={styles.sectionTitle}>Shelter Location</Text>

            <Text style={styles.label}>Latitude</Text>
            <TextInput
              style={styles.input}
              placeholder="Example: 22.3569"
              placeholderTextColor={COLORS.muted}
              value={latitude}
              onChangeText={setLatitude}
              keyboardType="decimal-pad"
            />

            <Text style={styles.label}>Longitude</Text>
            <TextInput
              style={styles.input}
              placeholder="Example: 91.7832"
              placeholderTextColor={COLORS.muted}
              value={longitude}
              onChangeText={setLongitude}
              keyboardType="decimal-pad"
            />

            <Text style={styles.sectionTitle}>Accommodation</Text>

            <Text style={styles.label}>Total Capacity</Text>
            <TextInput
              style={styles.input}
              placeholder="Maximum number of people"
              placeholderTextColor={COLORS.muted}
              value={totalCapacity}
              onChangeText={setTotalCapacity}
              keyboardType="number-pad"
            />

            <Text style={styles.helperText}>
              Your shelter will remain pending until an administrator verifies it.
            </Text>

            <Button
              title="Submit Shelter  →"
              onPress={handleSubmit}
              loading={loading}
              style={styles.submitButton}
            />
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

  keyboard: {
    flex: 1,
  },

  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  eyebrow: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.accent,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 36,
    color: COLORS.primary,
    marginTop: 4,
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.muted,
    marginTop: SPACING.xs,
    marginBottom: SPACING.lg,
  },

  formCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 23,
    color: COLORS.primary,
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },

  label: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },

  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: 13,
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },

  multilineInput: {
    minHeight: 90,
  },

  helperText: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.muted,
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },

  submitButton: {
    marginTop: SPACING.sm,
  },
});
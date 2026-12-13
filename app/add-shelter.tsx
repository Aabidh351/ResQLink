
<<<<<<< HEAD
import { useState } from "react";
=======
import { useState, useEffect } from "react";
>>>>>>> upstream/main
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
<<<<<<< HEAD
import { router } from "expo-router";
=======
import { router, useLocalSearchParams } from "expo-router";
>>>>>>> upstream/main

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

export default function AddShelterScreen() {
<<<<<<< HEAD
=======
  const {
    name: selectedName,
    address: selectedAddress,
    latitude: selectedLatitude,
    longitude: selectedLongitude,
    totalCapacity: selectedCapacity,
  } = useLocalSearchParams<{
    name?: string;
    address?: string;
    latitude?: string;
    longitude?: string;
    totalCapacity?: string;
  }>();

>>>>>>> upstream/main
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [totalCapacity, setTotalCapacity] = useState("");

  const [loading, setLoading] = useState(false);

<<<<<<< HEAD
=======
  useEffect(() => {
    if (selectedName !== undefined) setName(selectedName);
    if (selectedAddress !== undefined) setAddress(selectedAddress);
    if (selectedLatitude !== undefined) setLatitude(selectedLatitude);
    if (selectedLongitude !== undefined) setLongitude(selectedLongitude);
    if (selectedCapacity !== undefined) setTotalCapacity(selectedCapacity);
  }, [
    selectedName,
    selectedAddress,
    selectedLatitude,
    selectedLongitude,
    selectedCapacity,
  ]);

>>>>>>> upstream/main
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
<<<<<<< HEAD
      Alert.alert("Invalid location", "Please enter valid latitude and longitude values.");
=======
      Alert.alert(
        "Invalid location",
        "Please enter valid latitude and longitude values."
      );
>>>>>>> upstream/main
      return;
    }

    if (!Number.isInteger(capacity) || capacity <= 0) {
<<<<<<< HEAD
      Alert.alert("Invalid capacity", "Capacity must be a positive whole number.");
=======
      Alert.alert(
        "Invalid capacity",
        "Capacity must be a positive whole number."
      );
>>>>>>> upstream/main
      return;
    }

    try {
      setLoading(true);

<<<<<<< HEAD
      const { data: tokenData, error: tokenError } =
        await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Unable to authenticate your request.");
=======
      let jwtToken: string | null = null;

      const { data: sessionData, error: sessionError } =
        await authClient.getSession({
          fetchOptions: {
            onSuccess: (ctx) => {
              jwtToken = ctx.response.headers.get("set-auth-jwt");
            },
          },
        });

      if (sessionError || !sessionData?.session || !jwtToken) {
        throw new Error("Unable to retrieve authentication token.");
>>>>>>> upstream/main
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/shelters`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
<<<<<<< HEAD
            Authorization: `Bearer ${tokenData.token}`,
=======
            Authorization: `Bearer ${jwtToken}`,
>>>>>>> upstream/main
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
<<<<<<< HEAD
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
=======
        [{ text: "OK", onPress: () => router.back() }]
>>>>>>> upstream/main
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

<<<<<<< HEAD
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
=======
            <Button
              title={
                latitude && longitude
                  ? "Change Location  →"
                  : "Select Location on Map  →"
              }
              variant="outline"
              onPress={() =>
                router.push({
                  pathname: "/select-shelter-location",
                  params: {
                    name,
                    address,
                    totalCapacity,
                  },
                })
              }
              style={styles.submitButton}
            />

            {latitude && longitude ? (
              <View style={styles.locationInfo}>
                <Text style={styles.locationTitle}>Location Selected</Text>
                <Text style={styles.locationCoordinates}>
                  Latitude: {latitude}
                </Text>
                <Text style={styles.locationCoordinates}>
                  Longitude: {longitude}
                </Text>
              </View>
            ) : (
              <Text style={styles.helperText}>
                Select your shelter's position on the map.
              </Text>
            )}
>>>>>>> upstream/main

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
<<<<<<< HEAD
});
=======

  locationInfo: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },

  locationTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.success,
    marginBottom: SPACING.xs,
  },

  locationCoordinates: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 3,
  },
});
>>>>>>> upstream/main

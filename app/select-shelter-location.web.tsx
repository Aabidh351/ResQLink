<<<<<<< HEAD
=======

>>>>>>> upstream/main
import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

export default function SelectShelterLocationScreen() {
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  const handleConfirm = () => {
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (
      !latitude.trim() ||
      !longitude.trim() ||
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90 ||
      !Number.isFinite(lng) ||
      lng < -180 ||
      lng > 180
    ) {
      Alert.alert("Invalid location", "Please enter valid coordinates.");
      return;
    }

    router.navigate({
      pathname: "/add-shelter",
      params: {
        latitude: String(lat),
        longitude: String(lng),
      },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.heading}>Choose Location</Text>

        <Text style={styles.description}>
          Interactive map selection is available in the Android app.
          For browser testing, enter the shelter coordinates below.
        </Text>

        <Text style={styles.label}>Latitude</Text>
        <TextInput
          style={styles.input}
          placeholder="Example: 22.3569"
          placeholderTextColor={COLORS.muted}
          keyboardType="decimal-pad"
          value={latitude}
          onChangeText={setLatitude}
        />

        <Text style={styles.label}>Longitude</Text>
        <TextInput
          style={styles.input}
          placeholder="Example: 91.7832"
          placeholderTextColor={COLORS.muted}
          keyboardType="decimal-pad"
          value={longitude}
          onChangeText={setLongitude}
        />

        <Button
          title="Confirm Location"
          onPress={handleConfirm}
          style={styles.button}
        />

        <Button
          title="Go Back"
          variant="outline"
          onPress={() => router.back()}
          style={styles.button}
        />
      </View>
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
  },
  heading: {
    fontFamily: FONTS.heading,
    fontSize: 30,
    color: COLORS.primary,
  },
  description: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.muted,
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  label: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontFamily: FONTS.body,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  button: {
    marginTop: SPACING.sm,
  },
<<<<<<< HEAD
});
=======
});
>>>>>>> upstream/main

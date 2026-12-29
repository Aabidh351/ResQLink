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
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";

import {
  COLORS,
  FONTS,
  SPACING,
  RADIUS,
} from "../../constants/theme";

const CATEGORIES = [
  "Food",
  "Medicine",
  "Rescue",
  "Transport",
  "Other",
] as const;

const PRIORITIES = [
  "Low",
  "Medium",
  "High",
  "Critical",
] as const;

type Category = (typeof CATEGORIES)[number];
type Priority = (typeof PRIORITIES)[number];

type ChoiceProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

function ChoiceChip({ label, selected, onPress }: ChoiceProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        selected && styles.selectedChip,
      ]}
    >
      <Text
        style={[
          styles.chipText,
          selected && styles.selectedChipText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function NewRequestScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("Food");
  const [priority, setPriority] = useState<Priority>("High");

  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  const [error, setError] = useState("");
  const [emergencyDate, setEmergencyDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const handleSubmit = () => {
    setError("");

    // Required field validation
    if (
      !title.trim() ||
      !description.trim() ||
      !address.trim()
    ) {
      setError(
        "Please enter the title, description and location."
      );
      return;
    }

    // Coordinate validation
    const lat = latitude.trim();
    const lon = longitude.trim();

    if (Boolean(lat) !== Boolean(lon)) {
      setError(
        "Please provide both latitude and longitude."
      );
      return;
    }

    if (lat) {
      const parsedLat = Number(lat);

      if (
        !Number.isFinite(parsedLat) ||
        parsedLat < -90 ||
        parsedLat > 90
      ) {
        setError("Latitude must be between -90 and 90.");
        return;
      }
    }

    if (lon) {
      const parsedLon = Number(lon);

      if (
        !Number.isFinite(parsedLon) ||
        parsedLon < -180 ||
        parsedLon > 180
      ) {
        setError("Longitude must be between -180 and 180.");
        return;
      }
    }

    // Frontend validation is complete.
    // Connect the POST API when the backend endpoint is available.
    Alert.alert(
      "Request details validated",
      "Your emergency request form is ready. It will be saved once the backend API is connected.",
      [{ text: "OK" }]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable
              onPress={() => router.back()}
              style={styles.backButton}
            >
              <Text style={styles.backText}>{"←"} Back</Text>
            </Pressable>

            <Text style={styles.brand}>ResQLink</Text>
          </View>

          {/* Page Heading */}
          <View style={styles.headingSection}>
            <Text style={styles.eyebrow}>
              EMERGENCY ASSISTANCE
            </Text>

            <Text style={styles.heading}>
              How can we help you?
            </Text>

            <Text style={styles.subtitle}>
              Tell us what happened and what assistance
              you need. Providing accurate details helps
              responders understand your situation.
            </Text>
          </View>

          {/* Form Card */}
          <View style={styles.formCard}>

            {/* Request Title */}
            <Text style={styles.label}>
              Request Title *
            </Text>

            <TextInput
              style={styles.input}
              placeholder="e.g. Need emergency food"
              placeholderTextColor={COLORS.muted}
              value={title}
              onChangeText={setTitle}
              maxLength={100}
            />

            {/* Category */}
            <Text style={styles.label}>
              Assistance Category *
            </Text>

            <View style={styles.chipContainer}>
              {CATEGORIES.map((item) => (
                <ChoiceChip
                  key={item}
                  label={item}
                  selected={category === item}
                  onPress={() => setCategory(item)}
                />
              ))}
            </View>

            {/* Priority */}
            <Text style={styles.label}>
              Emergency Priority *
            </Text>

            <View style={styles.chipContainer}>
              {PRIORITIES.map((item) => (
                <ChoiceChip
                  key={item}
                  label={item}
                  selected={priority === item}
                  onPress={() => setPriority(item)}
                />
              ))}
            </View>

            <Text style={styles.helperText}>
              Select the priority that best describes
              your emergency.
            </Text>

            {/* Date of Emergency */}
<Text style={styles.label}>
  Date of Emergency *
</Text>

<Pressable
  style={styles.input}
  onPress={() => setShowDatePicker(true)}
>
  <Text
    style={{
      fontFamily: FONTS.body,
      fontSize: 13,
      color: COLORS.text,
      lineHeight: 48,
    }}
  >
    {emergencyDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })}
  </Text>
</Pressable>

{showDatePicker && (
  <DateTimePicker
    value={emergencyDate}
    mode="date"
    maximumDate={new Date()}
    display={Platform.OS === "ios" ? "spinner" : "default"}
    onValueChange={(event, selectedDate) => {
      setShowDatePicker(Platform.OS === "ios");

      if (selectedDate) {
        setEmergencyDate(selectedDate);
      }
    }}
    onDismiss={() => setShowDatePicker(false)}
  />
)}

            {/* Description */}
            <Text style={styles.label}>
              Description *
            </Text>

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Describe the emergency and explain what assistance is needed..."
              placeholderTextColor={COLORS.muted}
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
              maxLength={1000}
            />

            <Text style={styles.characterCount}>
              {description.length}/1000 characters
            </Text>

            {/* Location */}
            <Text style={styles.label}>
              Emergency Location *
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Area, road, landmark or full address"
              placeholderTextColor={COLORS.muted}
              value={address}
              onChangeText={setAddress}
              maxLength={250}
            />

            {/* Coordinates */}
            <Text style={styles.label}>
              GPS Coordinates (Optional)
            </Text>

            <View style={styles.coordinateRow}>
              <View style={styles.coordinateField}>
                <Text style={styles.fieldCaption}>
                  LATITUDE
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="e.g. 22.3569"
                  placeholderTextColor={COLORS.muted}
                  keyboardType="decimal-pad"
                  value={latitude}
                  onChangeText={setLatitude}
                />
              </View>

              <View style={styles.coordinateField}>
                <Text style={styles.fieldCaption}>
                  LONGITUDE
                </Text>

                <TextInput
                  style={styles.input}
                  placeholder="e.g. 91.7832"
                  placeholderTextColor={COLORS.muted}
                  keyboardType="decimal-pad"
                  value={longitude}
                  onChangeText={setLongitude}
                />
              </View>
            </View>

            <Text style={styles.helperText}>
              Map-based location selection will be added
              in a later development step.
            </Text>

            {/* Validation Error */}
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>
                  {error}
                </Text>
              </View>
            ) : null}

            {/* Submit */}
            <Pressable
              onPress={handleSubmit}
              style={({ pressed }) => [
                styles.submitButton,
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.submitText}>
                Submit Emergency Request
              </Text>

              <Text style={styles.submitArrow}>
                {"→"}
              </Text>
            </Pressable>

            <Text style={styles.disclaimer}>
              Please provide accurate information.
              This platform is a community assistance
              service and does not replace official
              emergency services.
            </Text>
          </View>

          <Text style={styles.footer}>
            ResQLink • Connecting People, Resources & Support
          </Text>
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

  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.lg,
  },

  backButton: {
    paddingVertical: SPACING.sm,
  },

  backText: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.primary,
  },

  brand: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    color: COLORS.primary,
  },

  headingSection: {
    marginBottom: SPACING.lg,
  },

  eyebrow: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.accent,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 35,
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

  formCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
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
    minHeight: 115,
    paddingTop: SPACING.md,
  },

  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
  },

  chip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },

  selectedChip: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },

  chipText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.text,
  },

  selectedChipText: {
    color: COLORS.white,
  },

  helperText: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.muted,
    marginTop: SPACING.sm,
  },

  characterCount: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    textAlign: "right",
    marginTop: SPACING.xs,
  },

  coordinateRow: {
    flexDirection: "row",
    gap: SPACING.sm,
  },

  coordinateField: {
    flex: 1,
  },

  fieldCaption: {
    fontFamily: FONTS.semibold,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.muted,
    marginBottom: SPACING.sm,
  },

  errorBox: {
    backgroundColor: "#FCEAE7",
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },

  errorText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.critical,
    lineHeight: 18,
  },

  submitButton: {
    minHeight: 54,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  submitText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.onPrimary,
  },

  submitArrow: {
    fontSize: 22,
    color: COLORS.onPrimary,
  },

  pressed: {
    opacity: 0.8,
  },

  disclaimer: {
    fontFamily: FONTS.body,
    fontSize: 10,
    lineHeight: 16,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: SPACING.md,
  },

  footer: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: SPACING.lg,
  },
});
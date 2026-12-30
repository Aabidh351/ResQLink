import { useEffect,useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router,useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { authClient } from "../lib/auth-client";
import Button from "../components/ui/Button";
import {
  COLORS,
  FONTS,
  SPACING,
  RADIUS,
} from "../constants/theme";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";

const API_URL = process.env.EXPO_PUBLIC_API_URL!;

const assistanceTypes = [
  "Medical Assistance",
  "Food & Water",
  "Rescue",
  "Shelter",
  "Other",
];

export default function RequestAssistanceScreen() {
  const [type, setType] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [peopleCount, setPeopleCount] = useState("1");
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  const {
  address: selectedAddress,
  latitude: selectedLatitude,
  longitude: selectedLongitude,
  type: selectedType,
  description: selectedDescription,
  peopleCount: selectedPeopleCount,
} = useLocalSearchParams<{
  address?: string;
  latitude?: string;
  longitude?: string;
  type?: string;
  description?: string;
  peopleCount?: string;
}>();

const [latitude, setLatitude] = useState<number | null>(null);
const [longitude, setLongitude] = useState<number | null>(null);

useEffect(() => {
  if (selectedAddress) setLocation(selectedAddress);

  if (selectedLatitude && selectedLongitude) {
    setLatitude(Number(selectedLatitude));
    setLongitude(Number(selectedLongitude));
  }

  if (selectedType) setType(selectedType);
  if (selectedDescription) setDescription(selectedDescription);
  if (selectedPeopleCount) setPeopleCount(selectedPeopleCount);
}, [
  selectedAddress,
  selectedLatitude,
  selectedLongitude,
  selectedType,
  selectedDescription,
  selectedPeopleCount,
]);

const shareCurrentLocation = async () => {
  try {
    setGettingLocation(true);

    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Location Permission Required",
        "Please allow location access to share your current location."
      );
      return;
    }

    await Location.enableNetworkProviderAsync();

    const currentPosition = await Location.getCurrentPositionAsync({
  accuracy: Location.Accuracy.Highest,
  mayShowUserSettingsDialog: true,
  timeInterval: 1000,
});

    const { latitude: lat, longitude: lng } = currentPosition.coords;
    

    setLatitude(lat);
    setLongitude(lng);

    const addresses = await Location.reverseGeocodeAsync({
      latitude: lat,
      longitude: lng,
    });
    if (addresses.length > 0) {
      const address = addresses[0];

      const formattedAddress = [
  address.street,
  address.name,
  address.city,
  address.country,
]
  .filter(Boolean)
  .filter((value, index, array) => array.indexOf(value) === index)
  .join(", ");

      setLocation(
        formattedAddress ||
          address.name ||
          `${lat.toFixed(5)}, ${lng.toFixed(5)}`
      );
    } else {
      setLocation(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    }

    Alert.alert("Location Added", "Your current location has been selected.");
  } catch (error) {
    Alert.alert(
      "Location Error",
      "Unable to get your current location. Please try again."
    );
  } finally {
    setGettingLocation(false);
  }
};

  const handleSubmit = async () => {
    if (!type || !description.trim() || !location.trim()) {
      Alert.alert(
        "Incomplete Information",
        "Please complete all the required fields."
      );
      return;
    }

    const count = Number(peopleCount);

    if (!Number.isInteger(count) || count < 1) {
      Alert.alert(
        "Invalid Number",
        "Please enter a valid number of people."
      );
      return;
    }

    try {
      setLoading(true);

      // Retrieve the JWT from Better Auth.
      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Unable to retrieve your authentication token.");
      }

      // Submit the assistance request.
      const response = await fetch(
        `${API_URL}/api/assistance`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${data.token}`,
          },
          body: JSON.stringify({
  type,
  description,
  location,
  peopleCount,
  latitude,
  longitude,
}),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Unable to submit your request."
        );
      }

      Alert.alert(
        "Request Submitted",
        "Your assistance request has been submitted successfully.",
        [
          {
            text: "Continue",
            onPress: () => router.replace("/home"),
          },
        ]
      );
    } catch (error) {
      Alert.alert(
        "Submission Failed",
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
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={styles.backText}>← Back</Text>
          </Pressable>

          <View style={styles.headingSection}>
            <Text style={styles.label}>
              EMERGENCY ASSISTANCE
            </Text>

            <Text style={styles.title}>
              How can we help?
            </Text>

            <Text style={styles.subtitle}>
              Tell us what is happening so our community
              can connect you with the right support.
            </Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.fieldLabel}>
              What kind of help do you need?
            </Text>

            <View style={styles.typeContainer}>
              {assistanceTypes.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => setType(item)}
                  style={[
                    styles.typeOption,
                    type === item && styles.selectedType,
                  ]}
                >
                  <Text
                    style={[
                      styles.typeText,
                      type === item && styles.selectedTypeText,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.fieldLabel}>
              Describe your situation
            </Text>

            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Explain what happened and what help you need..."
              placeholderTextColor={COLORS.muted}
              multiline
              textAlignVertical="top"
              style={[styles.input, styles.descriptionInput]}
            />

            <Text style={styles.fieldLabel}>
              Your current location
            </Text>

            <View style={{ gap: SPACING.sm }}>
  <Pressable
    style={styles.locationPicker}
    onPress={shareCurrentLocation}
    disabled={gettingLocation}
  >
    {gettingLocation ? (
      <Ionicons
        name="sync-outline"
        size={20}
        color={COLORS.primary}
      />
    ) : (
      <Ionicons
        name="navigate-outline"
        size={20}
        color={COLORS.primary}
      />
    )}

    <Text style={[styles.locationPickerText, { flex: 1 }]}>
      {gettingLocation ? "Getting your location..." : "Use My Current Location"}
    </Text>
  </Pressable>

  <Pressable
    style={styles.locationPicker}
    onPress={() =>
      router.push({
        pathname: "/select-shelter-location",
        params: {
          purpose: "assistance",
          type,
          description,
          peopleCount,
        },
      })
    }
  >
    <Ionicons
      name="map-outline"
      size={20}
      color={COLORS.primary}
    />

    <View style={{ flex: 1 }}>
      <Text style={styles.locationPickerText}>
        {location || "Choose Location on Map"}
      </Text>

      {latitude !== null && longitude !== null && (
        <Text style={styles.locationCoordinates}>
          GPS coordinates selected
        </Text>
      )}
    </View>

    <Ionicons
      name="chevron-forward"
      size={20}
      color={COLORS.muted}
    />
  </Pressable>
</View>

            <Text style={styles.fieldLabel}>
              Number of people needing assistance
            </Text>

            <TextInput
              value={peopleCount}
              onChangeText={setPeopleCount}
              placeholder="1"
              placeholderTextColor={COLORS.muted}
              keyboardType="number-pad"
              style={styles.input}
            />

            <View style={styles.notice}>
              <Text style={styles.noticeTitle}>
                Important
              </Text>

              <Text style={styles.noticeText}>
                Please provide accurate information so
                responders can understand your situation.
              </Text>
            </View>

            <Button
              title="Submit Assistance Request  →"
              onPress={handleSubmit}
              loading={loading}
              disabled={loading}
              style={styles.submitButton}
            />

            <Text style={styles.footerText}>
              ResQLink • Connecting People, Resources & Support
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

  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  backButton: {
    alignSelf: "flex-start",
    paddingVertical: SPACING.sm,
  },

  backText: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.primary,
  },

  headingSection: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.xl,
  },

  label: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.accent,
  },

  title: {
    fontFamily: FONTS.heading,
    fontSize: 36,
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },

  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },

  form: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  fieldLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: SPACING.sm,
    marginTop: SPACING.lg,
  },

  typeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.sm,
  },

  typeOption: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },

  selectedType: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  typeText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.text,
  },

  selectedTypeText: {
    color: COLORS.onPrimary,
  },

  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.background,
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
  },

  descriptionInput: {
    minHeight: 125,
    paddingTop: SPACING.md,
  },

  notice: {
    backgroundColor: "#EAE5D7",
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.xl,
  },

  noticeTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.primary,
  },

  noticeText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.text,
    marginTop: SPACING.xs,
  },

  submitButton: {
    marginTop: SPACING.lg,
  },

  footerText: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: SPACING.lg,
  },
  locationPicker: {
  flexDirection: "row",
  alignItems: "center",
  gap: SPACING.sm,
  backgroundColor: COLORS.surface,
  borderWidth: 1,
  borderColor: COLORS.border,
  borderRadius: RADIUS.md,
  padding: SPACING.md,
  minHeight: 55,
},
locationPickerText: {
  fontFamily: FONTS.body,
  fontSize: 14,
  color: COLORS.text,
},
locationCoordinates: {
  fontFamily: FONTS.body,
  fontSize: 11,
  color: COLORS.success,
  marginTop: 3,
},
});

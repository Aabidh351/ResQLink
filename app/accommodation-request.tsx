
import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import DateTimePicker from "@react-native-community/datetimepicker";

const PAGE_SIZE = 10;

type Shelter = {
  _id: string;
  name: string;
  address: string;
  totalCapacity: number;
  occupied: number;
  reserved: number;
  availableCapacity: number;
};

function formatDateForDisplay(date: Date) {
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDateForApi(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

export default function AccommodationRequestScreen() {
  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [selectedShelter, setSelectedShelter] =
    useState<Shelter | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [numberOfPeople, setNumberOfPeople] = useState("1");
  const [requiredDate, setRequiredDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [additionalInformation, setAdditionalInformation] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchShelters();
  }, []);

  // Filter shelters by name and address.
  // Only shelters with available capacity are displayed.
  const filteredShelters = shelters.filter((shelter) => {
    const search = searchQuery.trim().toLowerCase();

    return (
      shelter.availableCapacity > 0 &&
      (shelter.name.toLowerCase().includes(search) ||
        shelter.address.toLowerCase().includes(search))
    );
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredShelters.length / PAGE_SIZE)
  );

  const paginatedShelters = filteredShelters.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  async function getToken() {
    let jwtToken: string | null = null;

    const { data, error } = await authClient.getSession({
      fetchOptions: {
        onSuccess: (ctx) => {
          jwtToken = ctx.response.headers.get("set-auth-jwt");
        },
      },
    });

    if (error || !data?.session || !jwtToken) {
      throw new Error("Unable to retrieve authentication token.");
    }

    return jwtToken;
  }

  async function fetchShelters() {
    try {
      setLoading(true);

      const token = await getToken();

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/shelters`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load shelters.");
      }

      if (!Array.isArray(data)) {
        throw new Error("Invalid shelter data received.");
      }

      setShelters(
        data.filter(
          (shelter: Shelter) => shelter.availableCapacity > 0
        )
      );

      setCurrentPage(1);
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message || "Unable to load available shelters."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleDateChange(event: any, selectedDate?: Date) {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }

    if (event.type !== "dismissed" && selectedDate) {
      setRequiredDate(selectedDate);
    }
  }

  function handleSelectShelter(shelter: Shelter) {
    setSelectedShelter(shelter);
  }

  function handleBackToShelters() {
    setSelectedShelter(null);
    setShowDatePicker(false);
  }

  async function handleSubmit() {
    if (!selectedShelter) {
      Alert.alert("Select a Shelter", "Please select a shelter first.");
      return;
    }

    const people = Number(numberOfPeople);

    if (!Number.isInteger(people) || people <= 0) {
      Alert.alert("Invalid Number", "Enter a valid number of people.");
      return;
    }

    if (!requiredDate) {
      Alert.alert("Required Date", "Please select the required date.");
      return;
    }

    const selectedDay = new Date(
      requiredDate.getFullYear(),
      requiredDate.getMonth(),
      requiredDate.getDate()
    );

    if (selectedDay < getToday()) {
      Alert.alert("Invalid Date", "The required date cannot be in the past.");
      return;
    }

    if (people > selectedShelter.availableCapacity) {
      Alert.alert(
        "Insufficient Capacity",
        `This shelter currently has space for ${selectedShelter.availableCapacity} people.`
      );
      return;
    }

    try {
      setSubmitting(true);

      const token = await getToken();

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/accommodations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            shelterId: selectedShelter._id,
            numberOfPeople: people,
            requiredDate: formatDateForApi(requiredDate),
            additionalInformation: additionalInformation.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to submit accommodation request."
        );
      }

      Alert.alert(
        "Request Submitted",
        "Your accommodation request has been submitted. The organization will review it.",
        [
          {
            text: "OK",
            onPress: () => router.back(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert(
        "Request Failed",
        error.message || "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function renderShelterList() {
    return (
      <>
        <Text style={styles.sectionTitle}>Available Shelters</Text>

        <TextInput
          style={styles.input}
          placeholder="Search by shelter name or address..."
          placeholderTextColor={COLORS.muted}
          value={searchQuery}
          onChangeText={(value) => {
            setSearchQuery(value);
            setCurrentPage(1);
          }}
        />

        {loading ? (
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
            style={styles.loader}
          />
        ) : filteredShelters.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {searchQuery.trim()
                ? "No shelters match your search."
                : "No shelters with available capacity are currently available."}
            </Text>

            {searchQuery.trim() !== "" && (
              <Pressable
                onPress={() => {
                  setSearchQuery("");
                  setCurrentPage(1);
                }}
              >
                <Text style={styles.retryText}>Clear Search</Text>
              </Pressable>
            )}

            <Pressable onPress={fetchShelters}>
              <Text style={styles.retryText}>Refresh Shelters</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <Text style={styles.resultCount}>
              {filteredShelters.length} available shelters
            </Text>

            {paginatedShelters.map((shelter) => (
              <Pressable
                key={shelter._id}
                style={styles.shelterCard}
                onPress={() => handleSelectShelter(shelter)}
              >
                <Text style={styles.shelterName}>
                  {shelter.name}
                </Text>

                <Text style={styles.shelterAddress}>
                  {shelter.address}
                </Text>

                <View style={styles.capacityRow}>
                  <Text style={styles.capacityLabel}>
                    Available capacity
                  </Text>

                  <Text style={styles.capacityValue}>
                    {shelter.availableCapacity} / {shelter.totalCapacity}
                  </Text>
                </View>

                <View style={styles.capacityBar}>
                  <View
                    style={[
                      styles.capacityFill,
                      {
                        width: `${
                          shelter.totalCapacity > 0
                            ? Math.max(
                                0,
                                Math.min(
                                  100,
                                  (shelter.availableCapacity /
                                    shelter.totalCapacity) *
                                    100
                                )
                              )
                            : 0
                        }%`,
                      },
                    ]}
                  />
                </View>

                <Text style={styles.selectShelterText}>
                  Apply for accommodation →
                </Text>
              </Pressable>
            ))}

            <View style={styles.pagination}>
              <Pressable
                style={[
                  styles.pageButton,
                  currentPage === 1 && styles.pageButtonDisabled,
                ]}
                disabled={currentPage === 1}
                onPress={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
              >
                <Text style={styles.pageButtonText}>Previous</Text>
              </Pressable>

              <Text style={styles.pageInfo}>
                Page {currentPage} of {totalPages}
              </Text>

              <Pressable
                style={[
                  styles.pageButton,
                  currentPage === totalPages &&
                    styles.pageButtonDisabled,
                ]}
                disabled={currentPage === totalPages}
                onPress={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
              >
                <Text style={styles.pageButtonText}>Next</Text>
              </Pressable>
            </View>
          </>
        )}
      </>
    );
  }

  function renderApplicationForm() {
    if (!selectedShelter) return null;

    return (
      <>
        <Pressable
          onPress={handleBackToShelters}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>
            ← Back to shelters
          </Text>
        </Pressable>

        <Text style={styles.sectionTitle}>Selected Shelter</Text>

        <View style={styles.shelterCard}>
          <Text style={styles.shelterName}>
            {selectedShelter.name}
          </Text>

          <Text style={styles.shelterAddress}>
            {selectedShelter.address}
          </Text>

          <View style={styles.capacityRow}>
            <Text style={styles.capacityLabel}>
              Available capacity
            </Text>

            <Text style={styles.capacityValue}>
              {selectedShelter.availableCapacity} /{" "}
              {selectedShelter.totalCapacity}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Accommodation Details</Text>

        <Text style={styles.label}>Number of People</Text>

        <TextInput
          style={styles.input}
          placeholder="Enter number of people"
          placeholderTextColor={COLORS.muted}
          keyboardType="number-pad"
          value={numberOfPeople}
          onChangeText={setNumberOfPeople}
        />

        <Text style={styles.label}>Required Date</Text>

        <Pressable
          style={styles.input}
          onPress={() => setShowDatePicker(true)}
        >
          <Text
            style={{
              fontFamily: FONTS.body,
              fontSize: 14,
              color: requiredDate ? COLORS.text : COLORS.muted,
            }}
          >
            {requiredDate
              ? formatDateForDisplay(requiredDate)
              : "Select a date"}
          </Text>
        </Pressable>

        {showDatePicker && (
          <View style={styles.datePickerContainer}>
            <DateTimePicker
              value={requiredDate || getToday()}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              minimumDate={getToday()}
              onChange={handleDateChange}
            />

            {Platform.OS === "ios" && (
              <Pressable
                style={styles.datePickerDone}
                onPress={() => setShowDatePicker(false)}
              >
                <Text style={styles.datePickerDoneText}>Done</Text>
              </Pressable>
            )}
          </View>
        )}

        <Text style={styles.label}>
          Additional Information (Optional)
        </Text>

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Provide any additional details..."
          placeholderTextColor={COLORS.muted}
          value={additionalInformation}
          onChangeText={setAdditionalInformation}
          multiline
          textAlignVertical="top"
        />

        <Pressable
          style={[
            styles.submitButton,
            submitting && styles.disabledButton,
          ]}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.onPrimary} />
          ) : (
            <Text style={styles.submitButtonText}>
              Submit Request
            </Text>
          )}
        </Pressable>
      </>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.title}>
              {selectedShelter
                ? "Apply for Accommodation"
                : "Available Shelters"}
            </Text>

            <Text style={styles.subtitle}>
              {selectedShelter
                ? "Provide your accommodation details below."
                : "Find a suitable shelter and apply for accommodation."}
            </Text>
          </View>

          {selectedShelter
            ? renderApplicationForm()
            : renderShelterList()}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING["2xl"],
  },
  header: {
    marginBottom: SPACING.xl,
  },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 30,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.muted,
    lineHeight: 21,
  },
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 23,
    color: COLORS.primary,
    marginTop: SPACING.md,
    marginBottom: SPACING.md,
  },
  loader: {
    marginVertical: SPACING.xl,
  },
  emptyContainer: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: RADIUS.lg,
    alignItems: "center",
    marginTop: SPACING.md,
  },
  emptyText: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    textAlign: "center",
  },
  retryText: {
    fontFamily: FONTS.body,
    color: COLORS.primary,
    fontWeight: "700",
    marginTop: SPACING.md,
  },
  resultCount: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  shelterCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  shelterName: {
    fontFamily: FONTS.body,
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.text,
  },
  shelterAddress: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },
  capacityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  capacityLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
  },
  capacityValue: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.primary,
  },
  capacityBar: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: RADIUS.full,
    overflow: "hidden",
  },
  capacityFill: {
    height: "100%",
    backgroundColor: COLORS.success,
    borderRadius: RADIUS.full,
  },
  selectShelterText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
    marginTop: SPACING.md,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: SPACING.md,
    marginBottom: SPACING.lg,
  },
  pageButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },
  pageButtonDisabled: {
    opacity: 0.4,
  },
  pageButtonText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.onPrimary,
  },
  pageInfo: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
  },
  backButton: {
    alignSelf: "flex-start",
    paddingVertical: SPACING.sm,
  },
  backButtonText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.primary,
  },
  label: {
    fontFamily: FONTS.body,
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.text,
    marginBottom: SPACING.xs,
    marginTop: SPACING.md,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
  },
  datePickerContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginTop: SPACING.sm,
  },
  datePickerDone: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: RADIUS.full,
    alignItems: "center",
    marginTop: SPACING.sm,
  },
  datePickerDoneText: {
    color: COLORS.onPrimary,
    fontFamily: FONTS.body,
    fontWeight: "700",
  },
  textArea: {
    minHeight: 110,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    padding: SPACING.md,
    alignItems: "center",
    justifyContent: "center",
    marginTop: SPACING.xl,
    minHeight: 52,
  },
  disabledButton: {
    opacity: 0.55,
  },
  submitButtonText: {
    fontFamily: FONTS.body,
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.onPrimary,
  },
});

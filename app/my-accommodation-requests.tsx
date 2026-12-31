
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";

const API_URL = process.env.EXPO_PUBLIC_API_URL!;

type Shelter = {
  _id: string;
  name: string;
  address: string;
  totalCapacity: number;
  occupied: number;
  reserved: number;
  availableCapacity: number;
};

type AccommodationRequest = {
  _id: string;
  shelterId: string;
  shelter?: {
    _id: string;
    name: string;
    address: string;
  };
  numberOfPeople: number;
  requiredDate: string;
  additionalInformation: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export default function MyAccommodationRequestsScreen() {
  const [requests, setRequests] = useState<AccommodationRequest[]>([]);
  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [error, setError] = useState("");

  const [editingRequest, setEditingRequest] =
    useState<AccommodationRequest | null>(null);

  const [selectedShelter, setSelectedShelter] =
    useState<Shelter | null>(null);
  const [numberOfPeople, setNumberOfPeople] = useState("");
  const [requiredDate, setRequiredDate] = useState(new Date());
  const [additionalInformation, setAdditionalInformation] =
    useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showShelters, setShowShelters] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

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
      throw new Error("Authentication required. Please sign in again.");
    }

    return jwtToken;
  }

  async function fetchRequests() {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/accommodations/mine`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load your accommodation requests."
        );
      }

      setRequests(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function fetchShelters() {
    const token = await getToken();

    const response = await fetch(`${API_URL}/api/shelters`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to load shelters.");
    }

    if (!Array.isArray(data)) {
      throw new Error("Invalid shelter information received.");
    }

    setShelters(data.filter(
      (shelter: Shelter) =>
        shelter.availableCapacity > 0
    ));
  }

  function getStatusColor(status: string) {
    switch (status.toLowerCase()) {
      case "completed":
        return COLORS.success;
      case "rejected":
        return COLORS.critical;
      case "accepted":
        return COLORS.medium;
      case "pending":
        return COLORS.muted;
      default:
        return COLORS.muted;
    }
  }

  function formatRequiredDate(dateString: string) {
    const [year, month, day] = dateString.split("-").map(Number);
    const date = new Date(year, month - 1, day);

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

  async function openEditForm(item: AccommodationRequest) {
    try {
      await fetchShelters();

      const existingShelter = {
        _id: item.shelterId || item.shelter?._id || "",
        name: item.shelter?.name || "Current shelter",
        address: item.shelter?.address || "",
        totalCapacity: 0,
        occupied: 0,
        reserved: 0,
        availableCapacity: 0,
      };

      const [year, month, day] = item.requiredDate
        .split("-")
        .map(Number);

      setSelectedShelter(existingShelter);
      setNumberOfPeople(String(item.numberOfPeople));
      setRequiredDate(new Date(year, month - 1, day));
      setAdditionalInformation(item.additionalInformation || "");
      setEditingRequest(item);
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Unable to open edit form."
      );
    }
  }

  function closeEditForm() {
    setEditingRequest(null);
    setSelectedShelter(null);
    setShowDatePicker(false);
    setShowShelters(false);
  }

  async function handleUpdate() {
    if (!editingRequest || !selectedShelter) {
      Alert.alert("Missing information", "Please select a shelter.");
      return;
    }

    const people = Number(numberOfPeople);

    if (!Number.isInteger(people) || people <= 0) {
      Alert.alert("Invalid number", "Please enter a valid number of people.");
      return;
    }

    if (requiredDate < getToday()) {
      Alert.alert("Invalid date", "Required date cannot be in the past.");
      return;
    }

    if (
      selectedShelter.availableCapacity > 0 &&
      people > selectedShelter.availableCapacity &&
      selectedShelter._id !== editingRequest.shelterId
    ) {
      Alert.alert(
        "Insufficient capacity",
        "The selected shelter does not have enough available capacity."
      );
      return;
    }

    try {
      setSaving(true);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/accommodations/${editingRequest._id}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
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
        throw new Error(data.message || "Unable to update request.");
      }

      closeEditForm();
      Alert.alert("Success", "Accommodation request updated successfully.");
      await fetchRequests();
    } catch (err) {
      Alert.alert(
        "Update failed",
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  }

  function handleDelete(item: AccommodationRequest) {
    Alert.alert(
      "Delete accommodation request",
      "Are you sure you want to delete this pending request? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteRequest(item._id),
        },
      ]
    );
  }

  async function deleteRequest(id: string) {
    try {
      setDeletingId(id);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/accommodations/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete request.");
      }

      setRequests((previous) =>
        previous.filter((request) => request._id !== id)
      );

      Alert.alert("Success", "Accommodation request deleted.");
    } catch (err) {
      Alert.alert(
        "Delete failed",
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setDeletingId("");
    }
  }

  function renderRequest({ item }: { item: AccommodationRequest }) {
    const statusColor = getStatusColor(item.status);
    const isPending = item.status.toLowerCase() === "pending";

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.shelterName}>
            {item.shelter?.name || "Shelter information unavailable"}
          </Text>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColor + "20" },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColor }]}>
              {item.status}
            </Text>
          </View>
        </View>

        <Text style={styles.detail}>
          Address: {item.shelter?.address || "Unavailable"}
        </Text>

        <Text style={styles.detail}>
          Number of people: {item.numberOfPeople}
        </Text>

        <Text style={styles.detail}>
          Required date: {formatRequiredDate(item.requiredDate)}
        </Text>

        {item.additionalInformation ? (
          <View style={styles.infoContainer}>
            <Text style={styles.infoLabel}>Additional Information</Text>
            <Text style={styles.infoText}>
              {item.additionalInformation}
            </Text>
          </View>
        ) : null}

        <Text style={styles.date}>
          Submitted: {new Date(item.createdAt).toLocaleDateString()}
        </Text>

        {isPending && (
          <View style={styles.actionRow}>
            <Pressable
              style={styles.editButton}
              onPress={() => openEditForm(item)}
              disabled={!!deletingId}
            >
              <Text style={styles.editButtonText}>Edit Request</Text>
            </Pressable>

            <Pressable
              style={styles.deleteButton}
              onPress={() => handleDelete(item)}
              disabled={deletingId === item._id}
            >
              {deletingId === item._id ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.deleteButtonText}>Delete</Text>
              )}
            </Pressable>
          </View>
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>My Accommodation Requests</Text>

      <Text style={styles.subtitle}>
        Track and manage the accommodation requests you've submitted.
      </Text>

      {loading && requests.length === 0 ? (
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
          style={styles.loader}
        />
      ) : error && requests.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>{error}</Text>

          <Pressable onPress={fetchRequests}>
            <Text style={styles.retryText}>Try Again</Text>
          </Pressable>
        </View>
      ) : requests.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>
            No accommodation requests yet
          </Text>

          <Text style={styles.emptyText}>
            Your submitted accommodation requests will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item._id}
          renderItem={renderRequest}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          onRefresh={fetchRequests}
          refreshing={loading}
        />
      )}

      <Modal
        visible={!!editingRequest}
        animationType="slide"
        onRequestClose={closeEditForm}
      >
        <View style={styles.modalContainer}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.modalHeading}>Edit Accommodation Request</Text>

            <Text style={styles.subtitle}>
              Update your pending accommodation request.
            </Text>

            <Text style={styles.inputLabel}>Shelter</Text>

            <Pressable
              style={styles.selectButton}
              onPress={() => setShowShelters(!showShelters)}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.selectText}>
                  {selectedShelter?.name || "Select a shelter"}
                </Text>
                {!!selectedShelter?.address && (
                  <Text style={styles.selectSubtext}>
                    {selectedShelter.address}
                  </Text>
                )}
              </View>
              <Text style={styles.selectArrow}>
                {showShelters ? "▲" : "▼"}
              </Text>
            </Pressable>

            {showShelters && (
              <View style={styles.shelterList}>
                {shelters.map((shelter) => (
                  <Pressable
                    key={shelter._id}
                    style={styles.shelterOption}
                    onPress={() => {
                      setSelectedShelter(shelter);
                      setShowShelters(false);
                    }}
                  >
                    <Text style={styles.shelterOptionName}>
                      {shelter.name}
                    </Text>
                    <Text style={styles.selectSubtext}>
                      {shelter.address}
                    </Text>
                    <Text style={styles.capacityText}>
                      Available capacity: {shelter.availableCapacity}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}

            <Text style={styles.inputLabel}>Number of people</Text>
            <TextInput
              style={styles.input}
              value={numberOfPeople}
              onChangeText={setNumberOfPeople}
              keyboardType="number-pad"
              placeholder="Enter number of people"
              placeholderTextColor={COLORS.muted}
            />

            <Text style={styles.inputLabel}>Required date</Text>
            <Pressable
              style={styles.selectButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.selectText}>
                {formatRequiredDate(formatDateForApi(requiredDate))}
              </Text>
              <Text style={styles.selectArrow}>▼</Text>
            </Pressable>

            {showDatePicker && (
              <DateTimePicker
                value={requiredDate}
                mode="date"
                display="default"
                minimumDate={getToday()}
                onChange={(event, selectedDate) => {
                  setShowDatePicker(false);
                  if (selectedDate) {
                    setRequiredDate(selectedDate);
                  }
                }}
              />
            )}

            <Text style={styles.inputLabel}>Additional information</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={additionalInformation}
              onChangeText={setAdditionalInformation}
              placeholder="Enter any additional information"
              placeholderTextColor={COLORS.muted}
              multiline
              textAlignVertical="top"
            />

            <Pressable
              style={[
                styles.saveButton,
                saving && styles.disabledButton,
              ]}
              onPress={handleUpdate}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveButtonText}>Save Changes</Text>
              )}
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={closeEditForm}
              disabled={saving}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 20,
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
  },
  heading: {
    fontFamily: FONTS.heading,
    fontSize: 30,
    color: COLORS.text,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.muted,
    marginTop: SPACING.xs,
    marginBottom: SPACING.lg,
  },
  loader: {
    marginTop: SPACING.xl,
  },
  list: {
    paddingBottom: SPACING.xl,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: SPACING.sm,
  },
  shelterName: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  statusText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    textTransform: "capitalize",
  },
  detail: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: SPACING.sm,
  },
  infoContainer: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginTop: SPACING.md,
  },
  infoLabel: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  infoText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
  },
  date: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: SPACING.md,
  },
  actionRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  editButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: "center",
  },
  editButtonText: {
    fontFamily: FONTS.bold,
    color: "#FFFFFF",
    fontSize: 13,
  },
  deleteButton: {
    flex: 1,
    backgroundColor: COLORS.critical,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: "center",
  },
  deleteButtonText: {
    fontFamily: FONTS.bold,
    color: "#FFFFFF",
    fontSize: 13,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.lg,
  },
  emptyTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.text,
    marginBottom: SPACING.sm,
    textAlign: "center",
  },
  emptyText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.muted,
    textAlign: "center",
  },
  retryText: {
    fontFamily: FONTS.bold,
    color: COLORS.primary,
    marginTop: SPACING.md,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
    paddingTop: 50,
  },
  modalHeading: {
    fontFamily: FONTS.heading,
    fontSize: 27,
    color: COLORS.text,
  },
  inputLabel: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.text,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
  },
  textArea: {
    minHeight: 110,
  },
  selectButton: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  selectText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
  },
  selectSubtext: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 3,
  },
  selectArrow: {
    color: COLORS.primary,
    fontSize: 13,
  },
  shelterList: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    marginTop: SPACING.xs,
  },
  shelterOption: {
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  shelterOptionName: {
    fontFamily: FONTS.bold,
    color: COLORS.text,
    fontSize: 14,
  },
  capacityText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.success,
    marginTop: 4,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    alignItems: "center",
    marginTop: SPACING.xl,
  },
  saveButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: "#FFFFFF",
  },
  disabledButton: {
    opacity: 0.6,
  },
  cancelButton: {
    padding: SPACING.md,
    alignItems: "center",
    marginBottom: SPACING.xl,
  },
  cancelButtonText: {
    fontFamily: FONTS.bold,
    color: COLORS.muted,
    fontSize: 14,
  },
});

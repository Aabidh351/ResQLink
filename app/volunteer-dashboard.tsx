import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  StyleSheet,
  Text,
  View,
  Modal,
  TextInput,
  Pressable,
  ScrollView,
} from "react-native";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";
import * as Location from "expo-location";
import MapView, { Marker } from "react-native-maps";

const API_URL = process.env.EXPO_PUBLIC_API_URL!;

type VolunteerTask = {
  _id: string;
  requester?: {
    name?: string;
    email?: string;
    phone?: string | null;
  };
  type: string;
  description: string;
  location: string;
  peopleCount: number;
  status: string;
  assignedAt?: string;
  createdAt: string;
  latitude?: number | null;
  longitude?: number | null;
};

type TaskStatus = "in-progress" | "completed";

export default function VolunteerDashboard() {
  const [tasks, setTasks] = useState<VolunteerTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState<{
    id: string;
    status: TaskStatus;
  } | null>(null);

  const [sharingLocation, setSharingLocation] = useState(false);
const [locationUpdatedAt, setLocationUpdatedAt] = useState<Date | null>(null);

const [rejectingTaskId, setRejectingTaskId] = useState<string | null>(null);
const [rejectionReason, setRejectionReason] = useState("");
const [submittingRejection, setSubmittingRejection] = useState(false);

const [currentPage, setCurrentPage] = useState(1);
const ITEMS_PER_PAGE = 10;

  useEffect(() => {
    fetchTasks();
  }, []);

  async function fetchTasks() {
    try {
      setLoading(true);
      setError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/assistance/volunteer-tasks`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load assigned tasks.");
      }

      setTasks(data.tasks || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const totalPages = Math.ceil(tasks.length / ITEMS_PER_PAGE);

const paginatedTasks = tasks.slice(
  (currentPage - 1) * ITEMS_PER_PAGE,
  currentPage * ITEMS_PER_PAGE
);

useEffect(() => {
  if (totalPages === 0) {
    setCurrentPage(1);
  } else if (currentPage > totalPages) {
    setCurrentPage(totalPages);
  }
}, [currentPage, totalPages]);

  async function shareMyLocation() {
  try {
    setSharingLocation(true);

    // Request foreground location permission
    const permission =
      await Location.requestForegroundPermissionsAsync();

    if (permission.status !== "granted") {
      Alert.alert(
        "Location Permission Required",
        "Please allow location access to share your current location."
      );
      return;
    }

    // Get current GPS location
    const currentLocation =
      await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

    const { latitude, longitude } = currentLocation.coords;

    // Get authentication token
    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;

    if (!token) {
      throw new Error("Please sign in again.");
    }

    // Send location to backend
    const response = await fetch(
      `${API_URL}/api/location/volunteer`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          latitude,
          longitude,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Unable to share your location."
      );
    }

    setLocationUpdatedAt(new Date());

    Alert.alert(
      "Location Shared",
      "Your current location has been shared successfully."
    );
  } catch (err) {
    Alert.alert(
      "Location Error",
      err instanceof Error
        ? err.message
        : "Unable to share your location."
    );
  } finally {
    setSharingLocation(false);
  }
}

  async function updateTaskStatus(id: string, status: TaskStatus) {
    try {
      setProcessing({ id, status });

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/assistance/${id}/volunteer-status`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update task.");
      }

      setTasks((current) =>
        current.map((task) =>
          task._id === id ? { ...task, status } : task
        )
      );

      Alert.alert("Success", `Task marked as ${status.replace("-", " ")}.`);
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setProcessing(null);
    }
  }


async function rejectAssignment() {
  if (!rejectingTaskId) return;

  const reason = rejectionReason.trim();

  if (reason.length < 5) {
    Alert.alert(
      "Reason Required",
      "Please explain why you cannot accept this assignment (at least 5 characters)."
    );
    return;
  }

  try {
    setSubmittingRejection(true);

    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;

    if (!token) {
      throw new Error("Please sign in again.");
    }

    const response = await fetch(
      `${API_URL}/api/assistance/${rejectingTaskId}/reject-assignment`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reason }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to reject assignment.");
    }

    setTasks((current) =>
      current.filter((task) => task._id !== rejectingTaskId)
    );

    setRejectingTaskId(null);
    setRejectionReason("");

    Alert.alert(
      "Assignment Rejected",
      "The organization can now assign this request to another volunteer."
    );
  } catch (err) {
    Alert.alert(
      "Error",
      err instanceof Error ? err.message : "Something went wrong."
    );
  } finally {
    setSubmittingRejection(false);
  }
}


  function renderTask({ item }: { item: VolunteerTask }) {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.type}>{item.type}</Text>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  item.status === "completed"
                    ? "#2F7D4F20"
                    : item.status === "in-progress"
                    ? "#1E4D5A20"
                    : "#A1620720",
              },
            ]}
          >
            <Text
              style={[
                styles.statusText,
                {
                  color:
                    item.status === "completed"
                      ? COLORS.success
                      : item.status === "in-progress"
                      ? COLORS.primary
                      : COLORS.medium,
                },
              ]}
            >
              {item.status === "accepted"
  ? "ASSIGNED"
  : item.status.replace("-", " ").toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={styles.description}>{item.description}</Text>

        <View style={styles.divider} />

        <Text style={styles.sectionHeading}>Requester Information</Text>

        <Text style={styles.detail}>
          Name: {item.requester?.name || "Not available"}
        </Text>

        <Text style={styles.detail}>
          Email: {item.requester?.email || "Not available"}
        </Text>

        <Text style={styles.detail}>
          Phone: {item.requester?.phone || "Not provided"}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.detail}>Location: {item.location}</Text>
        {item.latitude != null && item.longitude != null && (
  <MapView
    style={styles.taskMap}
    initialRegion={{
      latitude: item.latitude,
      longitude: item.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    }}
    scrollEnabled={false}
    zoomEnabled={false}
    rotateEnabled={false}
    pitchEnabled={false}
  >
    <Marker
      coordinate={{
        latitude: item.latitude,
        longitude: item.longitude,
      }}
      title="Assistance Location"
    />
  </MapView>
)}
{item.latitude != null && item.longitude != null && (
  <Button
    title="Open Directions"
    onPress={() =>
      Linking.openURL(
        `https://www.google.com/maps/dir/?api=1&destination=${item.latitude},${item.longitude}`
      ).catch(() => {
        Alert.alert("Error", "Unable to open map directions.");
      })
    }
    style={styles.actionButton}
  />
)}

        <Text style={styles.detail}>
          People affected: {item.peopleCount}
        </Text>

        <Text style={styles.date}>
          Assigned:{" "}
          {item.assignedAt
            ? new Date(item.assignedAt).toLocaleString()
            : "Not available"}
        </Text>

        {item.status === "accepted" && (
          <Button
            title="Start Task"
            onPress={() => updateTaskStatus(item._id, "in-progress")}
            loading={
              processing?.id === item._id &&
              processing.status === "in-progress"
            }
            disabled={processing !== null}
            style={styles.actionButton}
          />
        )}

        {item.status === "accepted" && (
  <Button
    title="Reject Assignment"
    variant="secondary"
    onPress={() => {
      setRejectingTaskId(item._id);
      setRejectionReason("");
    }}
    disabled={processing !== null || submittingRejection}
    style={styles.actionButton}
  />
)}

        {item.status === "in-progress" && (
          <Button
            title="Mark as Completed"
            onPress={() => updateTaskStatus(item._id, "completed")}
            loading={
              processing?.id === item._id &&
              processing.status === "completed"
            }
            disabled={processing !== null}
            style={styles.actionButton}
          />
        )}
      </View>
    );
  }

  return (
  <ScrollView
    style={styles.container}
    contentContainerStyle={styles.scrollContent}
    showsVerticalScrollIndicator={false}
  >
      <Text style={styles.heading}>Volunteer Dashboard</Text>
      <View style={styles.locationCard}>
  <View style={styles.locationHeader}>
    <View style={styles.locationIcon}>
      <Text style={styles.locationEmoji}>📍</Text>
    </View>

    <View style={{ flex: 1 }}>
      <Text style={styles.locationTitle}>
        Volunteer Location
      </Text>

      <Text style={styles.locationDescription}>
        Share your current location so organizations can find nearby volunteers.
      </Text>
    </View>
  </View>

  <Button
    title="Share My Current Location"
    onPress={shareMyLocation}
    loading={sharingLocation}
    disabled={sharingLocation}
    style={styles.locationButton}
  />

  {locationUpdatedAt && (
    <Text style={styles.locationUpdated}>
      Last shared: {locationUpdatedAt.toLocaleTimeString()}
    </Text>
  )}
</View>

      <View style={styles.headerRow}>
  <Text style={styles.subtitle}>
    View and manage your assigned assistance tasks.
  </Text>

  <Pressable
    onPress={fetchTasks}
    disabled={loading}
    style={({ pressed }) => [
      styles.refreshButton,
      pressed && styles.refreshButtonPressed,
      loading && styles.refreshButtonDisabled,
    ]}
  >
    <Text style={styles.refreshIcon}>↻</Text>
  </Pressable>
</View>

      {loading ? (
  <ActivityIndicator
    size="large"
    color={COLORS.primary}
    style={styles.loader}
  />
) : error ? (
  <View style={styles.emptyContainer}>
    <Text style={styles.errorText}>{error}</Text>

    <Button
      title="Try Again"
      onPress={fetchTasks}
      style={styles.retryButton}
    />
  </View>
) : tasks.length === 0 ? (
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyTitle}>No assigned tasks</Text>

    <Text style={styles.emptyText}>
      Tasks assigned to you by relief organizations will appear here.
    </Text>
  </View>
) : (
  paginatedTasks.map((task) => (
    <View key={task._id}>
      {renderTask({ item: task })}
    </View>
  ))
)}

{!loading && !error && totalPages > 1 && (
  <View style={styles.pagination}>
    <Pressable
      onPress={() => setCurrentPage((prev) => prev - 1)}
      disabled={currentPage === 1}
      style={[
        styles.paginationButton,
        currentPage === 1 && styles.paginationButtonDisabled,
      ]}
    >
      <Text style={styles.paginationButtonText}>Previous</Text>
    </Pressable>

    <Text style={styles.paginationInfo}>
      {currentPage} / {totalPages}
    </Text>

    <Pressable
      onPress={() => setCurrentPage((prev) => prev + 1)}
      disabled={currentPage === totalPages}
      style={[
        styles.paginationButton,
        currentPage === totalPages && styles.paginationButtonDisabled,
      ]}
    >
      <Text style={styles.paginationButtonText}>Next</Text>
    </Pressable>
  </View>
)}


<Modal
  visible={rejectingTaskId !== null}
  transparent
  animationType="fade"
  onRequestClose={() => {
    if (!submittingRejection) {
      setRejectingTaskId(null);
      setRejectionReason("");
    }
  }}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalContent}>
      <Text style={styles.modalTitle}>Reject Assignment</Text>

      <Text style={styles.modalDescription}>
        Please explain why you cannot take this assignment.
        The organization will see your explanation.
      </Text>

      <TextInput
        style={styles.reasonInput}
        placeholder="Describe your reason..."
        placeholderTextColor={COLORS.muted}
        multiline
        textAlignVertical="top"
        maxLength={500}
        value={rejectionReason}
        onChangeText={setRejectionReason}
        editable={!submittingRejection}
      />

      <Text style={styles.characterCount}>
        {rejectionReason.length}/500
      </Text>

      <Button
        title="Confirm Rejection"
        onPress={rejectAssignment}
        loading={submittingRejection}
        disabled={submittingRejection || rejectionReason.trim().length < 5}
        style={styles.actionButton}
      />

      <Button
        title="Cancel"
        variant="secondary"
        onPress={() => {
          setRejectingTaskId(null);
          setRejectionReason("");
        }}
        disabled={submittingRejection}
        style={styles.actionButton}
      />
    </View>
  </View>
</Modal>

      </ScrollView>
);
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
  },
  heading: {
    fontFamily: FONTS.heading,
    fontSize: 32,
    color: COLORS.text,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.muted,
    marginTop: SPACING.xs,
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
  type: {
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
  },
  description: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  sectionHeading: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  detail: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },
  date: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: SPACING.md,
  },
  actionButton: {
    marginTop: SPACING.lg,
  },
  retryButton: {
    marginTop: SPACING.md,
    minWidth: 140,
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
  },
  emptyText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.muted,
    textAlign: "center",
  },
  errorText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.critical,
    textAlign: "center",
  },
locationCard: {
  backgroundColor: COLORS.surface,
  borderRadius: RADIUS.lg,
  borderWidth: 1,
  borderColor: COLORS.border,
  padding: SPACING.md,
  marginTop: SPACING.md,
  marginBottom: SPACING.md,
},

locationHeader: {
  flexDirection: "row",
  alignItems: "center",
  gap: SPACING.md,
},

locationIcon: {
  width: 42,
  height: 42,
  borderRadius: RADIUS.md,
  backgroundColor: "#1E4D5A15",
  justifyContent: "center",
  alignItems: "center",
},

locationEmoji: {
  fontSize: 20,
},

locationTitle: {
  fontFamily: FONTS.bold,
  fontSize: 15,
  color: COLORS.text,
},

locationDescription: {
  fontFamily: FONTS.body,
  fontSize: 12,
  color: COLORS.muted,
  marginTop: 3,
},

locationButton: {
  marginTop: SPACING.md,
},

locationUpdated: {
  fontFamily: FONTS.body,
  fontSize: 11,
  color: COLORS.success,
  marginTop: SPACING.sm,
},
taskMap: {
  height: 160,
  width: "100%",
  borderRadius: RADIUS.md,
  marginTop: SPACING.md,
},

modalOverlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.5)",
  justifyContent: "center",
  alignItems: "center",
  padding: SPACING.lg,
},

modalContent: {
  width: "100%",
  backgroundColor: COLORS.surface,
  borderRadius: RADIUS.lg,
  padding: SPACING.lg,
},

modalTitle: {
  fontFamily: FONTS.heading,
  fontSize: 24,
  color: COLORS.text,
},

modalDescription: {
  fontFamily: FONTS.body,
  fontSize: 13,
  color: COLORS.muted,
  marginTop: SPACING.sm,
},

reasonInput: {
  minHeight: 120,
  borderWidth: 1,
  borderColor: COLORS.border,
  borderRadius: RADIUS.md,
  padding: SPACING.md,
  marginTop: SPACING.md,
  fontFamily: FONTS.body,
  fontSize: 14,
  color: COLORS.text,
},

characterCount: {
  fontFamily: FONTS.body,
  fontSize: 11,
  color: COLORS.muted,
  textAlign: "right",
  marginTop: SPACING.xs,
},
headerRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: SPACING.md,
  gap: SPACING.sm,
},

refreshButton: {
  width: 42,
  height: 42,
  borderRadius: 21,
  backgroundColor: COLORS.surface,
  borderWidth: 1,
  borderColor: COLORS.border,
  justifyContent: "center",
  alignItems: "center",
},

refreshIcon: {
  fontSize: 27,
  color: COLORS.primary,
  lineHeight: 32,
},

refreshButtonPressed: {
  opacity: 0.65,
},
scrollContent: {
  paddingBottom: SPACING.xl,
  flexGrow: 1,
},
refreshButtonDisabled: {
  opacity: 0.4,
},
pagination: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: SPACING.lg,
  marginTop: SPACING.md,
  marginBottom: SPACING.xl,
},
paginationButton: {
  minHeight: 42,
  paddingHorizontal: SPACING.lg,
  borderRadius: RADIUS.md,
  borderWidth: 1,
  borderColor: COLORS.border,
  backgroundColor: COLORS.surface,
  alignItems: "center",
  justifyContent: "center",
},
paginationButtonDisabled: {
  opacity: 0.4,
},
paginationButtonText: {
  fontFamily: FONTS.semibold,
  fontSize: 12,
  color: COLORS.primary,
},
paginationInfo: {
  fontFamily: FONTS.semibold,
  fontSize: 13,
  color: COLORS.text,
},
});
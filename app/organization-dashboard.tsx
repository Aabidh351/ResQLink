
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
  View,
} from "react-native";
import { router } from "expo-router";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

const API_URL = process.env.EXPO_PUBLIC_API_URL!;

type AssistanceRequest = {
  _id: string;
  requester: {
    name?: string;
    email?: string;
    phone?: string | null;
  };
  type: string;
  description: string;
  location: string;
  peopleCount: number;
  status: string;
  createdAt: string;
  assignedVolunteerId?: string | null;
  assignedVolunteerName?: string | null;
};

type Volunteer = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
};

type RequestStatus =
  | "accepted"
  | "rejected"
  | "in-progress"
  | "completed";

export default function OrganizationDashboard() {
  const [requests, setRequests] = useState<AssistanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [processing, setProcessing] = useState<{
    id: string;
    status: string;
  } | null>(null);

  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [volunteersLoading, setVolunteersLoading] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(
    null
  );
  const [assigningVolunteerId, setAssigningVolunteerId] = useState<
    string | null
  >(null);

  useEffect(() => {
    fetchIncomingRequests();
  }, []);

  async function getToken() {
    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;

    if (!token) {
      throw new Error("Please sign in again.");
    }

    return token;
  }

  async function fetchIncomingRequests() {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/assistance/incoming`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load incoming requests."
        );
      }

      setRequests(data.requests || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function updateRequestStatus(
    id: string,
    status: RequestStatus
  ) {
    try {
      setProcessing({ id, status });

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/assistance/${id}/status`,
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
        throw new Error(data.message || "Unable to update request.");
      }

      setRequests((current) =>
        current.map((request) =>
          request._id === id
            ? { ...request, status }
            : request
        )
      );

      Alert.alert("Success", `Request ${status} successfully.`);
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setProcessing(null);
    }
  }

  async function openVolunteerSelection(requestId: string) {
    try {
      setSelectedRequestId(requestId);
      setVolunteersLoading(true);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/assistance/volunteers`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load volunteers.");
      }

      setVolunteers(data.volunteers || []);
    } catch (err) {
      setSelectedRequestId(null);

      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setVolunteersLoading(false);
    }
  }

  async function assignVolunteer(volunteerId: string) {
    if (!selectedRequestId) return;

    try {
      setAssigningVolunteerId(volunteerId);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/assistance/${selectedRequestId}/assign/${volunteerId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to assign volunteer.");
      }

      const selectedVolunteer = volunteers.find(
        (volunteer) => volunteer.id === volunteerId
      );

      setRequests((current) =>
        current.map((request) =>
          request._id === selectedRequestId
            ? {
                ...request,
                assignedVolunteerId: volunteerId,
                assignedVolunteerName: selectedVolunteer?.name || "Volunteer",
              }
            : request
        )
      );

      setSelectedRequestId(null);
      Alert.alert("Success", "Volunteer assigned successfully.");
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setAssigningVolunteerId(null);
    }
  }

  function renderRequest({ item }: { item: AssistanceRequest }) {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.type}>{item.type}</Text>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  item.status === "completed" || item.status === "accepted"
                    ? "#2F7D4F20"
                    : item.status === "rejected"
                      ? "#B4231820"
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
                    item.status === "completed" || item.status === "accepted"
                      ? COLORS.success
                      : item.status === "rejected"
                        ? COLORS.critical
                        : item.status === "in-progress"
                          ? COLORS.primary
                          : COLORS.medium,
                },
              ]}
            >
              {item.status.replace("-", " ").toUpperCase()}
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

        <Text style={styles.detail}>
          People affected: {item.peopleCount}
        </Text>

        <Text style={styles.date}>
          Submitted: {new Date(item.createdAt).toLocaleString()}
        </Text>

        {item.assignedVolunteerName && (
          <View style={styles.assignedContainer}>
            <Text style={styles.assignedLabel}>Assigned Volunteer</Text>
            <Text style={styles.assignedName}>
              {item.assignedVolunteerName}
            </Text>
          </View>
        )}

        {item.status === "pending" && (
          <View style={styles.actions}>
            <Button
              title="Accept"
              onPress={() => updateRequestStatus(item._id, "accepted")}
              loading={
                processing?.id === item._id &&
                processing.status === "accepted"
              }
              disabled={processing !== null}
              style={styles.actionButton}
            />

            <Button
              title="Reject"
              variant="destructive"
              onPress={() => updateRequestStatus(item._id, "rejected")}
              loading={
                processing?.id === item._id &&
                processing.status === "rejected"
              }
              disabled={processing !== null}
              style={styles.actionButton}
            />
          </View>
        )}

        {item.status === "accepted" && (
          <>
            {!item.assignedVolunteerId ? (
              <Button
                title="Assign Volunteer"
                onPress={() => openVolunteerSelection(item._id)}
                disabled={processing !== null}
                style={styles.actionButton}
              />
            ) : (
              <Text style={styles.assignmentNote}>
                A volunteer has been assigned to this request.
              </Text>
            )}
          </>
        )}

      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Organization Dashboard</Text>

      <Text style={styles.subtitle}>
        Review incoming assistance requests.
      </Text>

      <Button
        title="Manage Accommodation Requests"
        onPress={() =>
          router.push("/organization-accommodation-requests")
        }
        style={styles.accommodationButton}
      />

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
            onPress={fetchIncomingRequests}
            style={styles.retryButton}
          />
        </View>
      ) : requests.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No incoming requests</Text>

          <Text style={styles.emptyText}>
            New pending assistance requests will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item._id}
          renderItem={renderRequest}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          onRefresh={fetchIncomingRequests}
          refreshing={loading}
        />
      )}

      <Modal
        visible={selectedRequestId !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedRequestId(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select a Volunteer</Text>

            <Text style={styles.modalSubtitle}>
              Choose an approved volunteer for this assistance request.
            </Text>

            {volunteersLoading ? (
              <ActivityIndicator
                size="large"
                color={COLORS.primary}
                style={styles.loader}
              />
            ) : volunteers.length === 0 ? (
              <Text style={styles.emptyText}>
                No approved volunteers are currently available.
              </Text>
            ) : (
              <FlatList
                data={volunteers}
                keyExtractor={(item) => item.id}
                style={styles.volunteerList}
                renderItem={({ item }) => (
                  <View style={styles.volunteerCard}>
                    <View style={styles.volunteerInfo}>
                      <Text style={styles.volunteerName}>
                        {item.name}
                      </Text>

                      <Text style={styles.detail}>{item.email}</Text>

                      {item.phone ? (
                        <Text style={styles.detail}>{item.phone}</Text>
                      ) : null}
                    </View>

                    <Button
                      title="Assign"
                      onPress={() => assignVolunteer(item.id)}
                      loading={assigningVolunteerId === item.id}
                      disabled={assigningVolunteerId !== null}
                      style={styles.assignButton}
                    />
                  </View>
                )}
              />
            )}

            <Button
              title="Close"
              variant="secondary"
              onPress={() => setSelectedRequestId(null)}
              disabled={assigningVolunteerId !== null}
              style={styles.closeButton}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
  actions: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.lg,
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
    marginVertical: SPACING.md,
  },
  errorText: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.critical,
    textAlign: "center",
  },
  accommodationButton: {
    marginBottom: SPACING.lg,
  },
  assignedContainer: {
    backgroundColor: "#E8EFED",
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
  assignedLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.muted,
  },
  assignedName: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },
  assignmentNote: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.success,
    marginTop: SPACING.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: SPACING.lg,
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    maxHeight: "80%",
  },
  modalTitle: {
    fontFamily: FONTS.heading,
    fontSize: 26,
    color: COLORS.primary,
  },
  modalSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
  },
  volunteerList: {
    maxHeight: 350,
  },
  volunteerCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  volunteerInfo: {
    flex: 1,
  },
  volunteerName: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    color: COLORS.text,
  },
  assignButton: {
    minWidth: 85,
  },
  closeButton: {
    marginTop: SPACING.md,
  },
});

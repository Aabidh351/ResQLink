import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

const API_URL = process.env.EXPO_PUBLIC_API_URL!;

type AccommodationRequest = {
  _id: string;
  shelterId: string;
  shelter?: {
    _id?: string;
    name?: string;
    address?: string;
  };
  citizen?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  numberOfPeople: number;
  requiredDate: string;
  additionalInformation?: string;
  status: "pending" | "accepted" | "rejected" | "completed";
  createdAt: string;
};

type ProcessingAction = {
  id: string;
  action: "accepted" | "rejected" | "completed";
} | null;

export default function OrganizationAccommodationRequests() {
  const [requests, setRequests] = useState<AccommodationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState<ProcessingAction>(null);

  const getToken = async () => {
    let token: string | null = null;

    await authClient.getSession({
      fetchOptions: {
        onSuccess: (context) => {
          token = context.response.headers.get("set-auth-jwt");
        },
      },
    });

    if (!token) {
      throw new Error("Please sign in again.");
    }

    return token;
  };

  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/accommodations/organization`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load accommodation requests."
        );
      }

      setRequests(Array.isArray(data) ? data : data.requests || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  async function updateRequest(
    id: string,
    action: "accepted" | "rejected" | "completed"
  ) {
    try {
      setProcessing({ id, action });

      const token = await getToken();

      const endpoint =
        action === "completed"
          ? `${API_URL}/api/accommodations/${id}/complete`
          : `${API_URL}/api/accommodations/${id}/review`;

      const response = await fetch(endpoint, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        ...(action !== "completed" && {
          body: JSON.stringify({ status: action }),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to update accommodation request."
        );
      }

      Alert.alert(
        "Success",
        action === "completed"
          ? "Accommodation request marked as completed."
          : `Accommodation request ${action} successfully.`
      );

      await fetchRequests();
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setProcessing(null);
    }
  }

  function formatRequiredDate(dateString: string) {
    const [year, month, day] = dateString.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  }

  function renderRequest({ item }: { item: AccommodationRequest }) {
    const statusColor =
      item.status === "accepted"
        ? COLORS.success
        : item.status === "rejected"
          ? COLORS.critical
          : item.status === "completed"
            ? COLORS.primary
            : COLORS.medium;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.shelterName}>
            {item.shelter?.name || "Shelter"}
          </Text>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: `${statusColor}20` },
            ]}
          >
            <Text style={[styles.statusText, { color: statusColor }]}>
              {item.status.toUpperCase()}
            </Text>
          </View>
        </View>

        <Text style={styles.address}>
          {item.shelter?.address || "Address unavailable"}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.requester}>
          Requested by: {item.citizen?.name || "Name unavailable"}
        </Text>

        {item.citizen?.email ? (
          <Text style={styles.detail}>
            Email: {item.citizen.email}
          </Text>
        ) : null}

        {item.citizen?.phone ? (
          <Text style={styles.detail}>
            Phone: {item.citizen.phone}
          </Text>
        ) : null}

        <Text style={styles.detail}>
          People requested: {item.numberOfPeople}
        </Text>

        <Text style={styles.detail}>
          Required date: {formatRequiredDate(item.requiredDate)}
        </Text>

        {item.additionalInformation ? (
          <View style={styles.additionalInfo}>
            <Text style={styles.sectionHeading}>
              Additional Information
            </Text>
            <Text style={styles.detail}>
              {item.additionalInformation}
            </Text>
          </View>
        ) : null}

        <Text style={styles.date}>
          Submitted: {new Date(item.createdAt).toLocaleString()}
        </Text>

        {item.status === "pending" && (
          <View style={styles.actions}>
            <Button
              title="Accept"
              onPress={() => updateRequest(item._id, "accepted")}
              loading={
                processing?.id === item._id &&
                processing.action === "accepted"
              }
              disabled={processing !== null}
              style={styles.actionButton}
            />

            <Button
              title="Reject"
              variant="destructive"
              onPress={() => updateRequest(item._id, "rejected")}
              loading={
                processing?.id === item._id &&
                processing.action === "rejected"
              }
              disabled={processing !== null}
              style={styles.actionButton}
            />
          </View>
        )}

        {item.status === "accepted" && (
          <Button
            title="Mark as Completed"
            onPress={() => updateRequest(item._id, "completed")}
            loading={
              processing?.id === item._id &&
              processing.action === "completed"
            }
            disabled={processing !== null}
            style={styles.completeButton}
          />
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Accommodation Requests</Text>

      <Text style={styles.subtitle}>
        Review accommodation requests submitted for your shelters.
      </Text>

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
            onPress={fetchRequests}
            style={styles.retryButton}
          />
        </View>
      ) : requests.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>
            No accommodation requests
          </Text>

          <Text style={styles.emptyText}>
            Requests submitted for your shelters will appear here.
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
  },
  address: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  requester: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  detail: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },
  additionalInfo: {
    marginTop: SPACING.md,
  },
  sectionHeading: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: SPACING.xs,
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
    flex: 1,
  },
  completeButton: {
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
});
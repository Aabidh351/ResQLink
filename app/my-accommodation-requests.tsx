
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Pressable,
  Text,
  View,
} from "react-native";
import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";

const API_URL = process.env.EXPO_PUBLIC_API_URL!;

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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  function renderRequest({ item }: { item: AccommodationRequest }) {
    const statusColor = getStatusColor(item.status);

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
            <Text
              style={[
                styles.statusText,
                { color: statusColor },
              ]}
            >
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
            <Text style={styles.infoLabel}>
              Additional Information
            </Text>
            <Text style={styles.infoText}>
              {item.additionalInformation}
            </Text>
          </View>
        ) : null}

        <Text style={styles.date}>
          Submitted: {new Date(item.createdAt).toLocaleDateString()}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        My Accommodation Requests
      </Text>

      <Text style={styles.subtitle}>
        Track the accommodation requests you've submitted.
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
});

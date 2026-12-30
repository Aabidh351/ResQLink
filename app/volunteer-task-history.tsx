
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

const API_URL = process.env.EXPO_PUBLIC_API_URL!;

type VolunteerTask = {
  _id: string;
  type: string;
  description: string;
  location: string;
  peopleCount: number;
  requester?: {
    name?: string;
    email?: string;
    phone?: string | null;
  };
  assignedAt?: string;
  updatedAt?: string;
};

export default function VolunteerTaskHistory() {
  const [tasks, setTasks] = useState<VolunteerTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTaskHistory();
  }, []);

  async function fetchTaskHistory() {
    try {
      setLoading(true);
      setError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch(
        `${API_URL}/api/assistance/volunteer-task-history`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load task history."
        );
      }

      setTasks(data.tasks || []);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  function renderTask({ item }: { item: VolunteerTask }) {
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.type}>{item.type}</Text>

          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>COMPLETED</Text>
          </View>
        </View>

        <Text style={styles.description}>
          {item.description}
        </Text>

        <View style={styles.divider} />

        <Text style={styles.sectionHeading}>
          Requester Information
        </Text>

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

        <Text style={styles.detail}>
          Location: {item.location}
        </Text>

        <Text style={styles.detail}>
          People affected: {item.peopleCount}
        </Text>

        <Text style={styles.date}>
          Assigned:{" "}
          {item.assignedAt
            ? new Date(item.assignedAt).toLocaleString()
            : "Not available"}
        </Text>

        <Text style={styles.date}>
          Completed:{" "}
          {item.updatedAt
            ? new Date(item.updatedAt).toLocaleString()
            : "Not available"}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Task History</Text>

      <Text style={styles.subtitle}>
        Review your previously completed assistance tasks.
      </Text>

      <Button
        title="Back to Dashboard"
        variant="secondary"
        onPress={() => router.back()}
        style={styles.backButton}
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
            onPress={fetchTaskHistory}
            style={styles.retryButton}
          />
        </View>
      ) : tasks.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>
            No completed tasks yet
          </Text>

          <Text style={styles.emptyText}>
            Your completed assistance tasks will appear here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item._id}
          renderItem={renderTask}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          onRefresh={fetchTaskHistory}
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
  backButton: {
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
    backgroundColor: "#2F7D4F20",
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  statusText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: COLORS.success,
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
  retryButton: {
    marginTop: SPACING.md,
  },
});

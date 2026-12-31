import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Pressable,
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
  status?: string;
  myAssignmentRejection?: {
  reason?: string;
  changedAt?: string;
} | null;
};

export default function VolunteerTaskHistory() {
  const [tasks, setTasks] = useState<VolunteerTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const ITEMS_PER_PAGE = 10;
  const [currentPage, setCurrentPage] = useState(1);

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


  function renderTask({ item }: { item: VolunteerTask }) {
    const isRejected = Boolean(item.myAssignmentRejection);
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.type}>{item.type}</Text>

          <View
  style={[
    styles.statusBadge,
    isRejected && styles.rejectedStatusBadge,
  ]}
>
  <Text
    style={[
      styles.statusText,
      isRejected && styles.rejectedStatusText,
    ]}
  >
    {isRejected ? "ASSIGNMENT REJECTED" : "COMPLETED"}
  </Text>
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

        {!isRejected && (
  <>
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
  </>
)}

        {item.myAssignmentRejection && (
  <>
    <View style={styles.divider} />

    <Text style={styles.sectionHeading}>
      Assignment Rejection
    </Text>

    <Text style={styles.detail}>
      Reason:{" "}
      {item.myAssignmentRejection.reason || "No reason recorded"}
    </Text>

    <Text style={styles.date}>
      Rejected:{" "}
      {item.myAssignmentRejection.changedAt
        ? new Date(
            item.myAssignmentRejection.changedAt
          ).toLocaleString()
        : "Not available"}
    </Text>
  </>
)}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Task History</Text>

      <Text style={styles.subtitle}>
          Review your completed tasks and previously rejected assignments.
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
  <>
    <FlatList
      data={paginatedTasks}
      keyExtractor={(item) => item._id}
      renderItem={renderTask}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
      onRefresh={fetchTaskHistory}
      refreshing={loading}
    />

    {totalPages > 1 && (
      <View style={styles.pagination}>
        <Pressable
          style={[
            styles.paginationButton,
            currentPage === 1 && styles.paginationButtonDisabled,
          ]}
          disabled={currentPage === 1}
          onPress={() => setCurrentPage((page) => page - 1)}
        >
          <Text style={styles.paginationButtonText}>Previous</Text>
        </Pressable>

        <Text style={styles.paginationInfo}>
          {currentPage} / {totalPages}
        </Text>

        <Pressable
          style={[
            styles.paginationButton,
            currentPage === totalPages &&
              styles.paginationButtonDisabled,
          ]}
          disabled={currentPage === totalPages}
          onPress={() => setCurrentPage((page) => page + 1)}
        >
          <Text style={styles.paginationButtonText}>Next</Text>
        </Pressable>
      </View>
    )}
  </>
)}
      {totalPages > 1 && (
  <View style={styles.pagination}>
    <Pressable
      style={[
        styles.paginationButton,
        currentPage === 1 && styles.paginationButtonDisabled,
      ]}
      disabled={currentPage === 1}
      onPress={() => setCurrentPage((page) => page - 1)}
    >
      <Text style={styles.paginationButtonText}>
        Previous
      </Text>
    </Pressable>

    <Text style={styles.paginationInfo}>
      {currentPage} / {totalPages}
    </Text>

    <Pressable
      style={[
        styles.paginationButton,
        currentPage === totalPages &&
          styles.paginationButtonDisabled,
      ]}
      disabled={currentPage === totalPages}
      onPress={() => setCurrentPage((page) => page + 1)}
    >
      <Text style={styles.paginationButtonText}>
        Next
      </Text>
    </Pressable>
  </View>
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
  rejectedStatusBadge: {
  backgroundColor: "#FCE8E8",
},

rejectedStatusText: {
  color: COLORS.critical,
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

import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

type Application = {
  id: string;
  userId: string;
  organizationName: string;
  organizationType: string;
  registrationNumber: string;
  contactPerson: string;
  contactPhone: string;
  address: string;
  description: string;
  createdAt: string;
};

export default function AdminOrganizationApplicationsScreen() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [selectedApplication, setSelectedApplication] =
    useState<Application | null>(null);
  const [reviewAction, setReviewAction] = useState<
    "approved" | "rejected" | null
  >(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const ITEMS_PER_PAGE = 10;
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(
  applications.length / ITEMS_PER_PAGE
);

const paginatedApplications = applications.slice(
  (currentPage - 1) * ITEMS_PER_PAGE,
  currentPage * ITEMS_PER_PAGE
);

  const fetchApplications = useCallback(async () => {
    try {
      setError("");

      const { data } = await authClient.token();
      const token = data?.token;

      if (!token) {
        throw new Error("Authentication token not found. Please sign in again.");
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/organization-applications/pending`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load applications.");
      }

      setApplications(result);
      setCurrentPage(1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load applications."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const openReviewModal = (
  application: Application,
  action: "approved" | "rejected"
) => {
  setSelectedApplication(application);
  setReviewAction(action);
  setRejectionReason("");
  setError("");
};

  const closeReviewModal = () => {
    if (saving) return;

    setSelectedApplication(null);
    setReviewAction(null);
    setRejectionReason("");
  };

  const submitReview = async () => {
    if (!selectedApplication || !reviewAction) return;

    if (reviewAction === "rejected" && !rejectionReason.trim()) {
      setError("Please provide a reason for rejecting this application.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const { data } = await authClient.token();
      const token = data?.token;

      if (!token) {
        throw new Error("Authentication token not found. Please sign in again.");
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/organization-applications/${selectedApplication.id}/review`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: reviewAction,
            rejectionReason: rejectionReason.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to review application.");
      }

      setApplications((previous) =>
        previous.filter((item) => item.id !== selectedApplication.id)
      );
      Alert.alert(
  "Success",
  reviewAction === "approved"
    ? "Organization application approved successfully."
    : "Organization application rejected successfully."
);

      setSelectedApplication(null);
      setReviewAction(null);
      setRejectionReason("");
      setCurrentPage(1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to review application."
      );
    } finally {
      setSaving(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchApplications();
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.heading}>Organization Applications</Text>
          <Text style={styles.subtitle}>
            Review applications from citizens who want to join the relief
            network.
          </Text>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}>
            <Ionicons
              name="business-outline"
              size={25}
              color={COLORS.primary}
            />
          </View>

          <View>
            <Text style={styles.summaryNumber}>{applications.length}</Text>
            <Text style={styles.summaryLabel}>Pending applications</Text>
          </View>
        </View>

        {!!error && <Text style={styles.errorText}>{error}</Text>}

        {loading ? (
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
            style={styles.loader}
          />
        ) : applications.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons
              name="checkmark-circle-outline"
              size={42}
              color={COLORS.success}
            />
            <Text style={styles.emptyTitle}>All caught up!</Text>
            <Text style={styles.emptyDescription}>
              There are no pending organization applications right now.
            </Text>
          </View>
        ) : (
          <>
          {paginatedApplications.map((application) => (
            <View key={application.id} style={styles.applicationCard}>
              <View style={styles.cardHeader}>
                <View style={styles.organizationIcon}>
                  <Ionicons
                    name="business"
                    size={23}
                    color={COLORS.primary}
                  />
                </View>

                <View style={styles.organizationInfo}>
                  <Text style={styles.organizationName}>
                    {application.organizationName}
                  </Text>
                  <Text style={styles.organizationType}>
                    {application.organizationType}
                  </Text>
                </View>

                <View style={styles.pendingBadge}>
                  <Text style={styles.pendingText}>Pending</Text>
                </View>
              </View>

              <View style={styles.details}>
                <Detail label="Contact Person" value={application.contactPerson} />
                <Detail label="Phone" value={application.contactPhone} />
                <Detail label="Address" value={application.address} />

                {application.registrationNumber ? (
                  <Detail
                    label="Registration Number"
                    value={application.registrationNumber}
                  />
                ) : null}

                <View style={styles.descriptionContainer}>
                  <Text style={styles.detailLabel}>About the Organization</Text>
                  <Text style={styles.description}>
                    {application.description}
                  </Text>
                </View>

                <Text style={styles.dateText}>
                  Submitted:{" "}
                  {new Date(application.createdAt).toLocaleDateString()}
                </Text>
              </View>

              <View style={styles.actions}>
                <Button
                  title="Approve"
                  onPress={() => openReviewModal(application, "approved")}
                  style={styles.actionButton}
                />

                <Button
                  title="Reject"
                  variant="destructive"
                  onPress={() => openReviewModal(application, "rejected")}
                  style={styles.actionButton}
                />
              </View>
            </View>
          ))
        }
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
  </>
)}

      </ScrollView>

      <Modal
        visible={!!selectedApplication && !!reviewAction}
        transparent
        animationType="fade"
        onRequestClose={closeReviewModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {reviewAction === "approved"
                ? "Approve Application?"
                : "Reject Application?"}
            </Text>

            <Text style={styles.modalDescription}>
              {reviewAction === "approved"
                ? `Approving ${selectedApplication?.organizationName} will change their account role to Relief Organization.`
                : `Please explain why ${selectedApplication?.organizationName} is being rejected.`}
            </Text>

            {reviewAction === "rejected" && (
              <TextInput
                style={styles.reasonInput}
                placeholder="Enter rejection reason..."
                placeholderTextColor={COLORS.muted}
                value={rejectionReason}
                onChangeText={setRejectionReason}
                multiline
                textAlignVertical="top"
              />
            )}

            <View style={styles.modalActions}>
              <Button
                title="Cancel"
                variant="outline"
                onPress={closeReviewModal}
                disabled={saving}
                style={styles.modalButton}
              />

              <Button
                title={reviewAction === "approved" ? "Approve" : "Reject"}
                variant={reviewAction === "approved" ? "primary" : "destructive"}
                onPress={submitReview}
                loading={saving}
                disabled={
                  saving ||
                  (reviewAction === "rejected" && !rejectionReason.trim())
                }
                style={styles.modalButton}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  header: {
    marginBottom: SPACING.lg,
  },
  heading: {
    fontFamily: FONTS.heading,
    fontSize: 29,
    color: COLORS.primary,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.muted,
    marginTop: 5,
  },
  summaryCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  summaryIcon: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: "#E8EFED",
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },
  summaryNumber: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    color: COLORS.primary,
  },
  summaryLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
  },
  loader: {
    marginTop: SPACING.xl,
  },
  errorText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.critical,
    marginBottom: SPACING.md,
  },
  emptyCard: {
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyTitle: {
    fontFamily: FONTS.heading,
    fontSize: 23,
    color: COLORS.primary,
    marginTop: SPACING.md,
  },
  emptyDescription: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 5,
  },
  applicationCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  organizationIcon: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: "#E8EFED",
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.sm,
  },
  organizationInfo: {
    flex: 1,
  },
  organizationName: {
    fontFamily: FONTS.semibold,
    fontSize: 16,
    color: COLORS.primary,
  },
  organizationType: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 3,
  },
  pendingBadge: {
    backgroundColor: "#F7EED5",
    borderRadius: RADIUS.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  pendingText: {
    fontFamily: FONTS.medium,
    fontSize: 10,
    color: "#916A16",
  },
  details: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.md,
  },
  detailRow: {
    marginBottom: SPACING.sm,
  },
  detailLabel: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.muted,
    marginBottom: 3,
  },
  detailValue: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 19,
  },
  descriptionContainer: {
    marginTop: SPACING.sm,
  },
  description: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 20,
  },
  dateText: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: SPACING.md,
  },
  actions: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  actionButton: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.md,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
  },
  modalTitle: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    color: COLORS.primary,
  },
  modalDescription: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 20,
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  reasonInput: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  modalActions: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  modalButton: {
    flex: 1,
  },
  pagination: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: SPACING.lg,
  paddingVertical: SPACING.lg,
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

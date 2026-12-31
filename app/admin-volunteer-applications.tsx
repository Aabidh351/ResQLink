import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { authClient } from "../lib/auth-client";
import {
  COLORS,
  FONTS,
  SPACING,
  RADIUS,
} from "../constants/theme";

const API_URL = process.env.EXPO_PUBLIC_API_URL!;

type VolunteerApplication = {
  id: string;
  name: string;
  email: string;
  phone: string;
  skills: string;
  availability: string;
  experience?: string;
  motivation: string;
  createdAt?: string;
};

export default function AdminVolunteerApplications() {
  const [applications, setApplications] = useState<
    VolunteerApplication[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const [selectedApplication, setSelectedApplication] =
    useState<VolunteerApplication | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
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

  const getToken = async () => {
    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;

    if (!token) {
      throw new Error("Unable to authenticate your request.");
    }

    return token;
  };

  const fetchApplications = async () => {
    try {
      setLoading(true);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/volunteer-applications/pending`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load volunteer applications."
        );
      }

      setApplications(
        Array.isArray(data)
          ? data
          : data.applications ?? []
      );
      setCurrentPage(1);
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message || "Unable to load applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchApplications();
    }, [])
  );

  const reviewApplication = async (
    application: VolunteerApplication,
    status: "approved" | "rejected",
    reason = ""
  ) => {
    try {
      setProcessingId(application.id);

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/volunteer-applications/${application.id}/review`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
            rejectionReason: reason,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to review this application."
        );
      }

      setApplications((previous) =>
        previous.filter((item) => item.id !== application.id)
      );

      setSelectedApplication(null);
      setShowRejectModal(false);
      setRejectionReason("");

      Alert.alert(
        "Success",
        status === "approved"
          ? `${application.name}'s volunteer application has been approved.`
          : `${application.name}'s volunteer application has been rejected.`
      );
      setCurrentPage(1);
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message || "Unable to review application."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const confirmApproval = (application: VolunteerApplication) => {
    Alert.alert(
      "Approve Volunteer",
      `Approve ${application.name} as a ResQLink volunteer?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Approve",
          onPress: () =>
            reviewApplication(application, "approved"),
        },
      ]
    );
  };

  const openRejectModal = (application: VolunteerApplication) => {
    setSelectedApplication(application);
    setRejectionReason("");
    setShowRejectModal(true);
  };

  const submitRejection = () => {
    if (!selectedApplication) return;

    if (!rejectionReason.trim()) {
      Alert.alert(
        "Reason Required",
        "Please provide a reason for rejecting this application."
      );
      return;
    }

    reviewApplication(
      selectedApplication,
      "rejected",
      rejectionReason.trim()
    );
  };

  const renderApplication = ({
    item,
  }: {
    item: VolunteerApplication;
  }) => (
    <View style={styles.applicationCard}>
      <View style={styles.applicantHeader}>
        <View style={styles.avatar}>
          <Ionicons
            name="person-outline"
            size={24}
            color={COLORS.primary}
          />
        </View>

        <View style={styles.applicantInfo}>
          <Text style={styles.applicantName}>{item.name}</Text>
          <Text style={styles.applicantEmail}>{item.email}</Text>
        </View>

        <View style={styles.pendingBadge}>
          <Text style={styles.pendingText}>Pending</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <Detail label="Phone" value={item.phone} />
      <Detail label="Skills" value={item.skills} />
      <Detail label="Availability" value={item.availability} />
      <Detail
        label="Experience"
        value={item.experience || "Not provided"}
      />
      <Detail label="Motivation" value={item.motivation} />

      <View style={styles.actionRow}>
        <Pressable
          style={styles.approveButton}
          disabled={processingId === item.id}
          onPress={() => confirmApproval(item)}
        >
          {processingId === item.id ? (
            <ActivityIndicator color={COLORS.surface} />
          ) : (
            <>
              <Ionicons
                name="checkmark"
                size={18}
                color={COLORS.surface}
              />
              <Text style={styles.approveButtonText}>Approve</Text>
            </>
          )}
        </Pressable>

        <Pressable
          style={styles.rejectButton}
          disabled={processingId === item.id}
          onPress={() => openRejectModal(item)}
        >
          <Ionicons
            name="close"
            size={18}
            color={COLORS.critical}
          />
          <Text style={styles.rejectButtonText}>Reject</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={COLORS.primary}
          />
        </Pressable>

        <View style={styles.headerText}>
          <Text style={styles.heading}>Volunteer Applications</Text>
          <Text style={styles.subtitle}>
            Review and manage volunteer applicants.
          </Text>
        </View>

        <Pressable
          style={styles.refreshButton}
          onPress={fetchApplications}
        >
          <Ionicons
            name="refresh"
            size={21}
            color={COLORS.primary}
          />
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>
            Loading applications...
          </Text>
        </View>
      ) : (
        <FlatList
          data={paginatedApplications}
          keyExtractor={(item) => item.id}
          renderItem={renderApplication}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="checkmark-done-circle-outline"
                size={54}
                color={COLORS.success}
              />
              <Text style={styles.emptyTitle}>
                No Pending Applications
              </Text>
              <Text style={styles.emptyDescription}>
                There are currently no volunteer applications waiting
                for review.
              </Text>
            </View>
          }
          ListFooterComponent={
  totalPages > 1 ? (
    <View style={styles.pagination}>
      <Pressable
        style={[
          styles.paginationButton,
          currentPage === 1 && styles.paginationButtonDisabled,
        ]}
        disabled={currentPage === 1}
        onPress={() =>
          setCurrentPage((page) => page - 1)
        }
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
        onPress={() =>
          setCurrentPage((page) => page + 1)
        }
      >
        <Text style={styles.paginationButtonText}>
          Next
        </Text>
      </Pressable>
    </View>
  ) : undefined
}
        />
      )}

      <Modal
        visible={showRejectModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRejectModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Reject Application
            </Text>

            <Text style={styles.modalDescription}>
              Provide a reason for rejecting{" "}
              {selectedApplication?.name}'s application.
            </Text>

            <TextInput
              style={styles.reasonInput}
              placeholder="Enter rejection reason..."
              placeholderTextColor={COLORS.muted}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={rejectionReason}
              onChangeText={setRejectionReason}
            />

            <View style={styles.modalActions}>
              <Pressable
                style={styles.modalCancelButton}
                onPress={() => setShowRejectModal(false)}
                disabled={processingId !== null}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={styles.modalRejectButton}
                onPress={submitRejection}
                disabled={processingId !== null}
              >
                {processingId ? (
                  <ActivityIndicator color={COLORS.surface} />
                ) : (
                  <Text style={styles.modalRejectText}>
                    Confirm Rejection
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detailItem}>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  backButton: {
    padding: 5,
  },
  headerText: {
    flex: 1,
  },
  heading: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    color: COLORS.text,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 3,
  },
  refreshButton: {
    padding: 9,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: 35,
    flexGrow: 1,
  },
  applicationCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  applicantHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  applicantInfo: {
    flex: 1,
  },
  applicantName: {
    fontFamily: FONTS.body,
    fontWeight: "700",
    fontSize: 15,
    color: COLORS.text,
  },
  applicantEmail: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 3,
  },
  pendingBadge: {
    backgroundColor: "#FFF3D9",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.md,
  },
  pendingText: {
    fontFamily: FONTS.body,
    fontSize: 11,
    fontWeight: "700",
    color: "#A16207",
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  detailItem: {
    marginBottom: SPACING.sm,
  },
  detailLabel: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginBottom: 3,
  },
  detailValue: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  approveButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.success,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  approveButtonText: {
    color: COLORS.surface,
    fontFamily: FONTS.body,
    fontWeight: "700",
  },
  rejectButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.critical,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  rejectButtonText: {
    color: COLORS.critical,
    fontFamily: FONTS.body,
    fontWeight: "700",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    marginTop: SPACING.md,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.xl,
  },
  emptyTitle: {
    fontFamily: FONTS.heading,
    fontSize: 23,
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  emptyDescription: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 21,
    marginTop: SPACING.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: SPACING.lg,
  },
  modalCard: {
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
    color: COLORS.muted,
    lineHeight: 21,
    marginTop: SPACING.sm,
    marginBottom: SPACING.md,
  },
  reasonInput: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    color: COLORS.text,
    fontFamily: FONTS.body,
    fontSize: 14,
  },
  modalActions: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.lg,
  },
  modalCancelButton: {
    flex: 1,
    minHeight: 45,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },
  modalCancelText: {
    color: COLORS.text,
    fontFamily: FONTS.body,
    fontWeight: "600",
  },
  modalRejectButton: {
    flex: 1,
    minHeight: 45,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.critical,
    justifyContent: "center",
    alignItems: "center",
  },
  modalRejectText: {
    color: COLORS.surface,
    fontFamily: FONTS.body,
    fontWeight: "700",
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
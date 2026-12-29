
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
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
  phone: string;
  skills: string;
  availability: string;
  experience?: string;
  motivation: string;
  status: "pending" | "approved" | "rejected" | "cancelled";
  rejectionReason?: string;
  createdAt?: string;
};

export default function VolunteerApplicationStatus() {
  const [application, setApplication] =
    useState<VolunteerApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const fetchApplication = async () => {
    try {
      setLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Unable to authenticate your request.");
      }

      const response = await fetch(
        `${API_URL}/api/volunteer-applications/mine`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load your application."
        );
      }

      setApplication(data.application ?? data ?? null);
    } catch (error: any) {
      Alert.alert(
        "Error",
        error.message || "Unable to load application status."
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchApplication();
    }, [])
  );

  const cancelApplication = () => {
    if (!application) return;

    Alert.alert(
      "Cancel Application",
      "Are you sure you want to cancel your volunteer application?",
      [
        { text: "Keep Application", style: "cancel" },
        {
          text: "Cancel Application",
          style: "destructive",
          onPress: async () => {
            try {
              setCancelling(true);

              const tokenResult = await authClient.token();
              const token = tokenResult.data?.token;

              if (!token) {
                throw new Error(
                  "Unable to authenticate your request."
                );
              }

              const response = await fetch(
                `${API_URL}/api/volunteer-applications/${application.id}`,
                {
                  method: "DELETE",
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );

              const data = await response.json();

              if (!response.ok) {
                throw new Error(
                  data.message || "Unable to cancel application."
                );
              }

              Alert.alert(
                "Application Cancelled",
                "Your volunteer application has been cancelled."
              );

              await fetchApplication();
            } catch (error: any) {
              Alert.alert(
                "Error",
                error.message || "Unable to cancel application."
              );
            } finally {
              setCancelling(false);
            }
          },
        },
      ]
    );
  };

  const getStatusColor = () => {
    switch (application?.status) {
      case "approved":
        return COLORS.success;
      case "rejected":
        return COLORS.critical;
      case "cancelled":
        return COLORS.muted;
      default:
        return COLORS.accent;
    }
  };

  const getStatusIcon = (): keyof typeof Ionicons.glyphMap => {
    switch (application?.status) {
      case "approved":
        return "checkmark-circle";
      case "rejected":
        return "close-circle";
      case "cancelled":
        return "ban";
      default:
        return "time";
    }
  };

  const getStatusMessage = () => {
    switch (application?.status) {
      case "approved":
        return "Congratulations! Your volunteer application has been approved. Your account now has volunteer access.";
      case "rejected":
        return "Your application was not approved. You can review the feedback below and submit a new application.";
      case "cancelled":
        return "You cancelled this volunteer application.";
      default:
        return "Your application is waiting for administrator review. You will be able to access volunteer features after approval.";
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading application...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={COLORS.primary}
          />
          <Text style={styles.backText}>Back</Text>
        </Pressable>

        <Text style={styles.heading}>Volunteer Application</Text>
        <Text style={styles.subtitle}>
          Track the progress of your volunteer application.
        </Text>

        {!application ? (
          <View style={styles.emptyCard}>
            <Ionicons
              name="document-text-outline"
              size={48}
              color={COLORS.accent}
            />

            <Text style={styles.emptyTitle}>
              No Application Found
            </Text>

            <Text style={styles.emptyDescription}>
              You haven't submitted a volunteer application yet.
            </Text>

            <Pressable
              style={styles.primaryButton}
              onPress={() =>
                router.push("/volunteer-application")
              }
            >
              <Text style={styles.primaryButtonText}>
                Apply to Become a Volunteer
              </Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.statusCard}>
              <View
                style={[
                  styles.statusIcon,
                  { backgroundColor: `${getStatusColor()}18` },
                ]}
              >
                <Ionicons
                  name={getStatusIcon()}
                  size={34}
                  color={getStatusColor()}
                />
              </View>

              <Text style={styles.statusLabel}>
                APPLICATION STATUS
              </Text>

              <Text
                style={[
                  styles.statusTitle,
                  { color: getStatusColor() },
                ]}
              >
                {application.status.toUpperCase()}
              </Text>

              <Text style={styles.statusDescription}>
                {getStatusMessage()}
              </Text>
            </View>

            <View style={styles.detailsCard}>
              <Text style={styles.sectionTitle}>
                Application Details
              </Text>

              <Detail label="Phone Number" value={application.phone} />
              <Detail label="Skills" value={application.skills} />
              <Detail
                label="Availability"
                value={application.availability}
              />
              <Detail
                label="Experience"
                value={application.experience || "Not provided"}
              />
              <Detail
                label="Motivation"
                value={application.motivation}
              />

              {application.status === "rejected" &&
                application.rejectionReason && (
                  <View style={styles.feedbackBox}>
                    <Text style={styles.feedbackTitle}>
                      Administrator Feedback
                    </Text>
                    <Text style={styles.feedbackText}>
                      {application.rejectionReason}
                    </Text>
                  </View>
                )}
            </View>

            {application.status === "pending" && (
              <View style={styles.actions}>
                <Pressable
                  style={styles.primaryButton}
                  onPress={() =>
                    router.push({
                      pathname: "/volunteer-application",
                      params: { editId: application.id },
                    })
                  }
                >
                  <Ionicons
                    name="create-outline"
                    size={19}
                    color={COLORS.surface}
                  />
                  <Text style={styles.primaryButtonText}>
                    Edit Application
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.cancelButton}
                  onPress={cancelApplication}
                  disabled={cancelling}
                >
                  {cancelling ? (
                    <ActivityIndicator color={COLORS.critical} />
                  ) : (
                    <Text style={styles.cancelButtonText}>
                      Cancel Application
                    </Text>
                  )}
                </Pressable>
              </View>
            )}

            {application.status === "rejected" && (
              <Pressable
                style={styles.primaryButton}
                onPress={() =>
                  router.push("/volunteer-application")
                }
              >
                <Text style={styles.primaryButtonText}>
                  Submit a New Application
                </Text>
              </Pressable>
            )}

            {application.status === "approved" && (
              <View style={styles.approvedBox}>
                <Ionicons
                  name="hand-left"
                  size={22}
                  color={COLORS.success}
                />
                <Text style={styles.approvedText}>
                  You are now a registered ResQLink volunteer.
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>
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
  content: {
    padding: SPACING.lg,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: SPACING.md,
    color: COLORS.muted,
    fontFamily: FONTS.body,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: SPACING.lg,
  },
  backText: {
    color: COLORS.primary,
    fontFamily: FONTS.body,
    fontSize: 15,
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
    marginTop: 5,
    marginBottom: SPACING.lg,
  },
  statusCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: "center",
    marginBottom: SPACING.lg,
  },
  statusIcon: {
    width: 66,
    height: 66,
    borderRadius: 33,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },
  statusLabel: {
    fontFamily: FONTS.body,
    fontSize: 11,
    letterSpacing: 1.5,
    color: COLORS.muted,
  },
  statusTitle: {
    fontFamily: FONTS.heading,
    fontSize: 27,
    marginTop: 5,
  },
  statusDescription: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
    textAlign: "center",
    lineHeight: 21,
    marginTop: SPACING.sm,
  },
  detailsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 22,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  detailItem: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: SPACING.sm,
  },
  detailLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginBottom: 4,
  },
  detailValue: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 21,
  },
  feedbackBox: {
    backgroundColor: "#FCEDEA",
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
  feedbackTitle: {
    fontFamily: FONTS.body,
    fontWeight: "700",
    color: COLORS.critical,
    marginBottom: 5,
  },
  feedbackText: {
    fontFamily: FONTS.body,
    color: COLORS.text,
    lineHeight: 21,
  },
  actions: {
    gap: SPACING.md,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    minHeight: 50,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  primaryButtonText: {
    color: COLORS.surface,
    fontFamily: FONTS.body,
    fontWeight: "700",
    fontSize: 14,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: COLORS.critical,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    color: COLORS.critical,
    fontFamily: FONTS.body,
    fontWeight: "700",
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: "center",
    gap: SPACING.md,
  },
  emptyTitle: {
    fontFamily: FONTS.heading,
    fontSize: 23,
    color: COLORS.text,
  },
  emptyDescription: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 21,
  },
  approvedBox: {
    backgroundColor: "#EAF4EC",
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  approvedText: {
    flex: 1,
    color: COLORS.success,
    fontFamily: FONTS.body,
    fontWeight: "600",
  },
});

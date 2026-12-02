
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

type Application = {
  id: string;
  organizationName: string;
  organizationType: string;
  registrationNumber: string;
  contactPerson: string;
  contactPhone: string;
  address: string;
  description: string;
  status: "pending" | "approved" | "rejected" | "cancelled";
  rejectionReason?: string;
  createdAt: string;
  reviewedAt?: string;
};

export default function OrganizationApplicationStatusScreen() {
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchApplication = useCallback(async () => {
    try {
      setError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Unable to authenticate your request.");
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/organization-applications/mine`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load your application.");
      }

      setApplication(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load your application."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplication();
  }, [fetchApplication]);

  const getStatusColor = () => {
    switch (application?.status) {
      case "approved":
        return COLORS.success;
      case "rejected":
        return COLORS.critical;
        case "cancelled":
  return COLORS.muted;
      default:
        return COLORS.medium;
    }
  };

  const getStatusIcon = () => {
    switch (application?.status) {
      case "approved":
        return "checkmark-circle";
      case "rejected":
        return "close-circle";
        case "cancelled":
  return "close-circle";
      default:
        return "time";
    }
  };

  const getStatusMessage = () => {
    switch (application?.status) {
      case "approved":
        return "Congratulations! Your organization application has been approved. You now have access to organization features.";
      case "rejected":
        return "Your application was not approved. Please review the reason below before submitting another application.";
      case "cancelled":
  return "You have cancelled this application. You can submit a new application whenever you're ready.";
        default:
        return "Your application has been received and is waiting for administrator review.";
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

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.messageContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={48}
            color={COLORS.critical}
          />
          <Text style={styles.messageTitle}>Something went wrong</Text>
          <Text style={styles.messageText}>{error}</Text>
          <Button title="Try Again" onPress={fetchApplication} />
        </View>
      </SafeAreaView>
    );
  }

  if (!application) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.messageContainer}>
          <Ionicons
            name="document-text-outline"
            size={52}
            color={COLORS.muted}
          />
          <Text style={styles.messageTitle}>No Application Found</Text>
          <Text style={styles.messageText}>
            You haven't submitted an organization application yet.
          </Text>
          <Button
            title="Apply Now"
            onPress={() => router.push("/organization-application")}
          />
        </View>
      </SafeAreaView>
    );
  }

  const statusColor = getStatusColor();

  const handleCancel = () => {
  Alert.alert(
    "Cancel Application",
    "Are you sure you want to cancel this application?",
    [
      { text: "Keep Application", style: "cancel" },
      {
        text: "Cancel Application",
        style: "destructive",
        onPress: async () => {
          try {
            const tokenResult = await authClient.token();
const token = tokenResult.data?.token;

if (!token) {
  throw new Error("Unable to authenticate your request.");
}

            const response = await fetch(
              `${process.env.EXPO_PUBLIC_API_URL}/api/organization-applications/${application.id}`,
              {
                method: "DELETE",
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            const data = await response.json();

            if (!response.ok) {
              throw new Error(data.message || "Unable to cancel application.");
            }

            Alert.alert("Cancelled", "Your application has been cancelled.");
            fetchApplication();
          } catch (error) {
            Alert.alert(
              "Error",
              error instanceof Error ? error.message : "Something went wrong."
            );
          }
        },
      },
    ]
  );
};

const handleEdit = () => {
  router.push({
    pathname: "/organization-application",
    params: {
      editId: application.id,
    },
  });
};

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Text style={styles.eyebrow}>APPLICATION TRACKER</Text>
          <Text style={styles.title}>Your Application</Text>
          <Text style={styles.subtitle}>
            Keep track of your organization's application progress.
          </Text>
        </View>

        <View style={styles.statusCard}>
          <View
            style={[
              styles.statusIcon,
              { backgroundColor: `${statusColor}18` },
            ]}
          >
            <Ionicons
              name={getStatusIcon() as any}
              size={34}
              color={statusColor}
            />
          </View>

          <Text style={styles.statusLabel}>APPLICATION STATUS</Text>

          <Text style={[styles.statusValue, { color: statusColor }]}>
            {application.status.toUpperCase()}
          </Text>

          <Text style={styles.statusDescription}>
            {getStatusMessage()}
          </Text>
        </View>

        {application.status === "rejected" &&
          application.rejectionReason && (
            <View style={styles.rejectionCard}>
              <Text style={styles.rejectionTitle}>Reason for Rejection</Text>
              <Text style={styles.rejectionText}>
                {application.rejectionReason}
              </Text>
            </View>
          )}

        <View style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>Organization Details</Text>

          <Detail label="Organization Name" value={application.organizationName} />
          <Detail label="Organization Type" value={application.organizationType} />

          {application.registrationNumber ? (
            <Detail
              label="Registration Number"
              value={application.registrationNumber}
            />
          ) : null}

          <Detail label="Contact Person" value={application.contactPerson} />
          <Detail label="Contact Phone" value={application.contactPhone} />
          <Detail label="Address" value={application.address} />
          <Detail label="Description" value={application.description} />
          <Detail
            label="Submitted On"
            value={new Date(application.createdAt).toLocaleDateString()}
          />
          {application.status === "pending" && (
  <View style={styles.actionContainer}>
    <Button
      title="Edit Application"
      onPress={handleEdit}
      variant="primary"
    />

    <Button
      title="Cancel Application"
      onPress={handleCancel}
      variant="destructive"
    />
  </View>
)}
        </View>
        

        {application.status === "pending" && (
          <View style={styles.infoCard}>
            <Ionicons
              name="information-circle-outline"
              size={21}
              color={COLORS.primary}
            />
            <Text style={styles.infoText}>
              Please wait while an administrator reviews your application.
              You can check this screen again for updates.
            </Text>
          </View>
        )}

        {application.status === "rejected" && (
          <Button
            title="Submit a New Application"
            onPress={() => router.push("/organization-application")}
            style={styles.actionButton}
          />
        )}

        {application.status === "approved" && (
          <Button
            title="Go to Organization Dashboard"
            onPress={() => router.replace("/home")}
            style={styles.actionButton}
          />
        )}

        <Button
          title="Refresh Status"
          variant="outline"
          onPress={fetchApplication}
          style={styles.refreshButton}
        />
      </ScrollView>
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
    padding: SPACING.lg,
    paddingBottom: SPACING["2xl"],
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: SPACING.md,
    fontFamily: FONTS.medium,
    color: COLORS.muted,
  },
  header: {
    marginBottom: SPACING.lg,
  },
  eyebrow: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 2,
    color: COLORS.accent,
    marginBottom: SPACING.sm,
  },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 34,
    color: COLORS.primary,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 21,
    marginTop: SPACING.sm,
  },
  statusCard: {
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.xl,
    marginBottom: SPACING.lg,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 7,
  },
  statusIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },
  statusLabel: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.muted,
  },
  statusValue: {
    fontFamily: FONTS.heading,
    fontSize: 30,
    marginTop: SPACING.xs,
  },
  statusDescription: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    lineHeight: 19,
    textAlign: "center",
    marginTop: SPACING.sm,
  },
  rejectionCard: {
    backgroundColor: "#FDF0ED",
    borderWidth: 1,
    borderColor: "#EBC6BE",
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  rejectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.critical,
    marginBottom: SPACING.sm,
  },
  rejectionText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 20,
  },
  detailsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 23,
    color: COLORS.primary,
    marginBottom: SPACING.md,
  },
  detailRow: {
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  detailLabel: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.muted,
    marginBottom: 5,
  },
  detailValue: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 19,
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8EFED",
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  infoText: {
    flex: 1,
    marginLeft: SPACING.sm,
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.primary,
    lineHeight: 19,
  },
  actionButton: {
    marginBottom: SPACING.md,
  },
  refreshButton: {
    marginTop: SPACING.sm,
  },
  messageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.xl,
  },
  messageTitle: {
    fontFamily: FONTS.heading,
    fontSize: 26,
    color: COLORS.primary,
    marginTop: SPACING.md,
    textAlign: "center",
  },
  messageText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 20,
    marginVertical: SPACING.lg,
  },
  actionContainer: {
  gap: SPACING.md,
  marginTop: SPACING.lg,
},
});


import { useState } from "react";
import {
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { authClient } from "../../lib/auth-client";
import Button from "../../components/ui/Button";

import {
  COLORS,
  FONTS,
  SPACING,
  RADIUS,
} from "../../constants/theme";

// Reusable volunteer action card
type ActionCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  onPress: () => void;
};

function ActionCard({
  icon,
  title,
  description,
  onPress,
}: ActionCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionCard,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.actionIcon}>
        <Ionicons
          name={icon}
          size={23}
          color={COLORS.primary}
        />
      </View>

      <Text style={styles.actionTitle}>
        {title}
      </Text>

      <Text style={styles.actionDescription}>
        {description}
      </Text>

      <View style={styles.actionFooter}>
        <Text style={styles.actionLink}>
          Explore
        </Text>

        <Ionicons
          name="arrow-forward"
          size={16}
          color={COLORS.accent}
        />
      </View>
    </Pressable>
  );
}

// Reusable task overview card
type MetricCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
};

function MetricCard({
  icon,
  label,
}: MetricCardProps) {
  return (
    <View style={styles.metricCard}>
      <Ionicons
        name={icon}
        size={22}
        color={COLORS.accent}
      />

      <Text style={styles.metricValue}>—</Text>

      <Text style={styles.metricLabel}>
        {label}
      </Text>
    </View>
  );
}

export default function VolunteerDashboard() {
  const { data: session } = authClient.useSession();

  const [loading, setLoading] = useState(false);

  const displayName =
    session?.user.name?.trim() || "Volunteer";

  const firstName = displayName.split(" ")[0];

  // Temporary notice for screens not developed yet.
  const handleComingSoon = (feature: string) => {
    Alert.alert(
      feature,
      "This volunteer feature is currently under development."
    );
  };

  // Existing Better Auth logout functionality.
  const handleSignOut = async () => {
    try {
      setLoading(true);

      const { error } = await authClient.signOut();

      if (error) {
        Alert.alert("Logout failed", error.message);
        return;
      }

      router.replace("/");
    } catch {
      Alert.alert(
        "Error",
        "Unable to sign out. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* HEADER */}
        <View style={styles.header}>
          <Image
            source={require("../../assets/images/resqlink-logo-horizontal.png")}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="ResQLink logo"
          />

          <Pressable
            style={styles.avatar}
            onPress={() => router.push("/profile")}
          >
            <Text style={styles.avatarText}>
              {firstName.charAt(0).toUpperCase()}
            </Text>
          </Pressable>
        </View>

        {/* WELCOME */}
        <View style={styles.welcomeSection}>
          <Text style={styles.eyebrow}>
            VOLUNTEER PORTAL
          </Text>

          <Text style={styles.welcomeTitle}>
            Welcome, {firstName}!
          </Text>

          <Text style={styles.welcomeDescription}>
            Your time and dedication can make a
            real difference in someone's life.
          </Text>
        </View>

        {/* VOLUNTEER INTRODUCTION */}
        <View style={styles.heroCard}>
          <View style={styles.heroIcon}>
            <Ionicons
              name="hand-left-outline"
              size={27}
              color={COLORS.onPrimary}
            />
          </View>

          <Text style={styles.heroTitle}>
            Be Someone's Helping Hand
          </Text>

          <Text style={styles.heroDescription}>
            Find people who need assistance, respond
            to emergency requests and help your
            community recover.
          </Text>

          <Pressable
            style={({ pressed }) => [
              styles.heroButton,
              pressed && styles.pressed,
            ]}
            onPress={() =>
              handleComingSoon("Available Requests")
            }
          >
            <Text style={styles.heroButtonText}>
              Explore Assistance Requests
            </Text>

            <Ionicons
              name="arrow-forward"
              size={18}
              color={COLORS.primary}
            />
          </Pressable>
        </View>

        {/* AVAILABILITY */}
        <View style={styles.availabilityCard}>
          <View style={styles.availabilityIcon}>
            <Ionicons
              name="calendar-outline"
              size={22}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.availabilityContent}>
            <Text style={styles.availabilityTitle}>
              Volunteer Availability
            </Text>

            <Text style={styles.availabilityDescription}>
              Your availability settings will appear here.
            </Text>
          </View>

          <View style={styles.pendingBadge}>
            <Text style={styles.pendingText}>
              Not set
            </Text>
          </View>
        </View>

        {/* TASK OVERVIEW */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Your Activity
            </Text>

            <Text style={styles.sectionSubtitle}>
              Overview of your volunteer activities
            </Text>
          </View>
        </View>

        <View style={styles.metricGrid}>
          <MetricCard
            icon="search-outline"
            label="Available Requests"
          />

          <MetricCard
            icon="clipboard-outline"
            label="Assigned Tasks"
          />

          <MetricCard
            icon="checkmark-circle-outline"
            label="Completed Tasks"
          />
        </View>

        <Text style={styles.dataNote}>
          Task statistics will appear here after
          connecting the volunteer APIs.
        </Text>

        {/* VOLUNTEER SERVICES */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Volunteer Services
            </Text>

            <Text style={styles.sectionSubtitle}>
              Manage your assistance activities
            </Text>
          </View>
        </View>

        <View style={styles.actionGrid}>
          <ActionCard
            icon="search-outline"
            title="Available Requests"
            description="Find people who need emergency assistance."
            onPress={() =>
              handleComingSoon("Available Requests")
            }
          />

          <ActionCard
            icon="briefcase-outline"
            title="My Tasks"
            description="Review and manage your assigned tasks."
            onPress={() =>
              handleComingSoon("My Assigned Tasks")
            }
          />

          <ActionCard
            icon="time-outline"
            title="Task History"
            description="View your previous volunteer activities."
            onPress={() =>
              handleComingSoon("Task History")
            }
          />

          <ActionCard
            icon="person-circle-outline"
            title="My Profile"
            description="View and manage your volunteer profile."
            onPress={() => router.push("/profile")}
          />
        </View>

        {/* INFORMATION */}
        <View style={styles.infoCard}>
          <Ionicons
            name="information-circle-outline"
            size={23}
            color={COLORS.primary}
          />

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>
              Every Contribution Matters
            </Text>

            <Text style={styles.infoDescription}>
              Respond responsibly to assistance requests
              and keep your task information updated.
            </Text>
          </View>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Connecting People, Resources & Support.
          </Text>

          <Text style={styles.versionText}>
            ResQLink • Volunteer Portal
          </Text>
        </View>

      </ScrollView>

      {/* SIGN OUT */}
      <View style={styles.logoutContainer}>
        <Button
          title="Sign out"
          variant="secondary"
          onPress={handleSignOut}
          loading={loading}
          style={styles.logoutButton}
        />
      </View>
    </SafeAreaView>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  logo: {
    width: 185,
    height: 65,
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  avatarText: {
    fontFamily: FONTS.bold,
    fontSize: 17,
    color: COLORS.onPrimary,
  },

  // Welcome
  welcomeSection: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },

  eyebrow: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.accent,
  },

  welcomeTitle: {
    fontFamily: FONTS.heading,
    fontSize: 37,
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },

  welcomeDescription: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },

  // Hero
  heroCard: {
    backgroundColor: COLORS.primary,
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    marginBottom: SPACING.lg,
  },

  heroIcon: {
    width: 49,
    height: 49,
    borderRadius: RADIUS.md,
    backgroundColor: "rgba(255,255,255,0.14)",
    alignItems: "center",
    justifyContent: "center",
  },

  heroTitle: {
    fontFamily: FONTS.heading,
    fontSize: 28,
    color: COLORS.white,
    marginTop: SPACING.md,
  },

  heroDescription: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 20,
    color: COLORS.onPrimary,
    marginTop: SPACING.sm,
  },

  heroButton: {
    minHeight: 49,
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  heroButtonText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.white,
  },

  // Availability
  availabilityCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.xl,
  },

  availabilityIcon: {
    width: 43,
    height: 43,
    borderRadius: RADIUS.md,
    backgroundColor: "#EAE5D7",
    justifyContent: "center",
    alignItems: "center",
  },

  availabilityContent: {
    flex: 1,
    marginLeft: SPACING.sm,
  },

  availabilityTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.primary,
  },

  availabilityDescription: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    marginTop: 3,
  },

  pendingBadge: {
    backgroundColor: "#EAE5D7",
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },

  pendingText: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    color: COLORS.primary,
  },

  // Sections
  sectionHeader: {
    marginBottom: SPACING.md,
  },

  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 27,
    color: COLORS.primary,
  },

  sectionSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },

  // Metrics
  metricGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },

  metricCard: {
    flex: 1,
    minHeight: 115,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.sm,
    alignItems: "center",
    justifyContent: "center",
  },

  metricValue: {
    fontFamily: FONTS.bold,
    fontSize: 23,
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },

  metricLabel: {
    fontFamily: FONTS.medium,
    fontSize: 9,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: 3,
  },

  dataNote: {
    fontFamily: FONTS.body,
    fontSize: 10,
    lineHeight: 16,
    color: COLORS.muted,
    marginTop: SPACING.sm,
    marginBottom: SPACING.xl,
  },

  // Action cards
  actionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  actionCard: {
    width: "48%",
    minHeight: 165,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },

  actionIcon: {
    width: 42,
    height: 42,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.sm,
  },

  actionTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.text,
  },

  actionDescription: {
    fontFamily: FONTS.body,
    fontSize: 10,
    lineHeight: 16,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },

  actionFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "auto",
    paddingTop: SPACING.sm,
  },

  actionLink: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.primary,
  },

  pressed: {
    opacity: 0.75,
  },

  // Information
  infoCard: {
    flexDirection: "row",
    backgroundColor: "#EAE5D7",
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginTop: SPACING.sm,
  },

  infoContent: {
    flex: 1,
    marginLeft: SPACING.sm,
  },

  infoTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.primary,
  },

  infoDescription: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.text,
    marginTop: SPACING.xs,
  },

  // Footer
  footer: {
    alignItems: "center",
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },

  footerText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.muted,
  },

  versionText: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },

  // Logout
  logoutContainer: {
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },

  logoutButton: {
    minHeight: 46,
  },
});

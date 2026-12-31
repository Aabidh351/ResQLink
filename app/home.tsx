import { useCallback,useState } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Image,
  StyleSheet,
  Alert,
} from "react-native";
import { router,useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { authClient } from "../lib/auth-client";
import {
  COLORS,
  FONTS,
  SPACING,
  RADIUS,
} from "../constants/theme";
import Button from "../components/ui/Button";

type ServiceCardProps = {
  number: string;
  title: string;
  description: string;
  onPress: () => void;
};

function ServiceCard({
  number,
  title,
  description,
  onPress,
}: ServiceCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.serviceCard,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.serviceIcon}>
        <Text style={styles.serviceNumber}>{number}</Text>
      </View>

      <Text style={styles.serviceTitle}>{title}</Text>

      <Text style={styles.serviceDescription}>
        {description}
      </Text>

      <Text style={styles.cardArrow}>Explore {"→"}</Text>
    </Pressable>
  );
}

function NotificationButton({
  count,
}: {
  count: number;
}) {
  return (
    <Pressable
      style={styles.notificationButton}
      onPress={() => router.push("/notifications")}
    >
      <Ionicons
        name="notifications-outline"
        size={23}
        color={COLORS.primary}
      />

      {count > 0 && (
        <View style={styles.notificationBadge}>
          <Text style={styles.notificationBadgeText}>
            {count > 99 ? "99+" : count}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

export default function HomeScreen() {
  const { data: session } = authClient.useSession();
  const [loading, setLoading] = useState(false);

  const [unreadCount, setUnreadCount] = useState(0);

const fetchUnreadCount = useCallback(async () => {
  try {
    const { data } = await authClient.token();

    if (!data?.token) return;

    const response = await fetch(
      `${process.env.EXPO_PUBLIC_API_URL}/api/notifications/unread-count`,
      {
        headers: {
          Authorization: `Bearer ${data.token}`,
        },
      }
    );

    if (!response.ok) return;

    const result = await response.json();
    setUnreadCount(result.unreadCount ?? result.count ?? 0);
  } catch (error) {
    console.error("Fetch unread notifications error:", error);
  }
}, []);

useFocusEffect(
  useCallback(() => {
    fetchUnreadCount();

    const interval = setInterval(fetchUnreadCount, 30000);

    return () => clearInterval(interval);
  }, [fetchUnreadCount])
);

  const displayName = session?.user.name?.trim() || "there";
  const firstName = displayName.split(" ")[0];

  const isOrganization = session?.user.role === "organization";
  const isAdministrator = session?.user.role === "administrator";
  const isCitizen = session?.user.role === "citizen";
  const isVolunteer = session?.user.role === "volunteer";
  const canViewVolunteerApplication = isCitizen || isVolunteer;

  const handleComingSoon = (feature: string) => {
    Alert.alert(
      feature,
      "This section is being developed and will be available soon."
    );
  };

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

  // ADMINISTRATOR HOME
  if (isAdministrator) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
  <Image
    source={require("../assets/images/resqlink-logo-horizontal.png")}
    style={styles.logo}
    resizeMode="contain"
    accessibilityLabel="ResQLink logo"
  />

  <View style={styles.headerActions}>
    <NotificationButton count={unreadCount} />

    <Pressable
      style={styles.avatar}
      onPress={() => router.push("/profile")}
    >
      <Text style={styles.avatarText}>
        {firstName.charAt(0).toUpperCase()}
      </Text>
    </Pressable>
  </View>
</View>

          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeLabel}>
              ADMINISTRATION PORTAL
            </Text>

            <Text style={styles.welcomeTitle}>
              Welcome, {firstName}!
            </Text>

            <Text style={styles.welcomeDescription}>
              Manage ResQLink services, review shelter submissions,
              and oversee community support activities.
            </Text>
          </View>

          <View style={styles.adminCard}>
            <View style={styles.emergencyBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.emergencyBadgeText}>
                ADMINISTRATION
              </Text>
            </View>

            <Text style={styles.emergencyTitle}>
              Shelter Verification
            </Text>

            <Text style={styles.emergencyDescription}>
              Review shelters submitted by relief organizations.
              Verify their information or reject submissions
              that do not meet the requirements.
            </Text>

            <Button
              title="Review Shelters  →"
              onPress={() => router.push("/admin-shelters")}
              style={styles.emergencyButton}
            />
          </View>

          <Pressable
            style={styles.adminActionCard}
            onPress={() => router.push("/admin-users")}
          >
            <View style={styles.adminActionIcon}>
              <Ionicons
                name="people-outline"
                size={24}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.adminActionContent}>
              <Text style={styles.adminActionTitle}>
                Manage Users
              </Text>

              <Text style={styles.adminActionDescription}>
                View users and manage their account roles.
              </Text>
            </View>

            <Ionicons
              name="arrow-forward-circle"
              size={24}
              color={COLORS.accent}
            />
          </Pressable>

          <Pressable
  style={styles.adminActionCard}
  onPress={() => router.push("/admin-assistance-requests")}
>
  <View style={styles.adminActionIcon}>
    <Ionicons
      name="document-text-outline"
      size={24}
      color={COLORS.primary}
    />
  </View>

  <View style={styles.adminActionContent}>
    <Text style={styles.adminActionTitle}>
      Assistance Requests
    </Text>

    <Text style={styles.adminActionDescription}>
      View complete request history, monitor assignments,
      and manage assistance requests.
    </Text>
  </View>

  <Ionicons
    name="arrow-forward-circle"
    size={24}
    color={COLORS.accent}
  />
</Pressable>

          <Pressable
            style={styles.adminActionCard}
            onPress={() =>
              router.push("/admin-organization-applications")
            }
          >
            <View style={styles.adminActionIcon}>
              <Ionicons
                name="business-outline"
                size={24}
                color={COLORS.primary}
              />
            </View>

            <View style={styles.adminActionContent}>
              <Text style={styles.adminActionTitle}>
                Organization Applications
              </Text>

              <Text style={styles.adminActionDescription}>
                Review and approve relief organization applications.
              </Text>
            </View>

            <Ionicons
              name="arrow-forward-circle"
              size={24}
              color={COLORS.accent}
            />
          </Pressable>
          <Pressable
  style={styles.adminActionCard}
  onPress={() => router.push("/admin-volunteer-applications")}
>
  <View style={styles.adminActionIcon}>
    <Ionicons
      name="hand-left-outline"
      size={24}
      color={COLORS.primary}
    />
  </View>

  <View style={styles.adminActionContent}>
    <Text style={styles.adminActionTitle}>
      Volunteer Applications
    </Text>

    <Text style={styles.adminActionDescription}>
      Review and approve volunteer applications.
    </Text>
  </View>

  <Ionicons
    name="arrow-forward-circle"
    size={24}
    color={COLORS.accent}
  />
</Pressable>

          <View style={styles.informationCard}>
            <Text style={styles.informationTitle}>
              Responsible management builds trust.
            </Text>

            <Text style={styles.informationDescription}>
              Help maintain reliable information and ensure
              that essential community services remain accessible.
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Connecting People, Resources & Support.
            </Text>

            <Text style={styles.versionText}>
              ResQLink • Administration Portal
            </Text>
          </View>
        </ScrollView>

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


  // VOLUNTEER HOME
  if (isVolunteer) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
  <Image
    source={require("../assets/images/resqlink-logo-horizontal.png")}
    style={styles.logo}
    resizeMode="contain"
    accessibilityLabel="ResQLink logo"
  />

  <View style={styles.headerActions}>
    <NotificationButton count={unreadCount} />

    <Pressable
      style={styles.avatar}
      onPress={() => router.push("/profile")}
    >
      <Text style={styles.avatarText}>
        {firstName.charAt(0).toUpperCase()}
      </Text>
    </Pressable>
  </View>
</View>

          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeLabel}>
              VOLUNTEER PORTAL
            </Text>

            <Text style={styles.welcomeTitle}>
              Welcome, {firstName}!
            </Text>

            <Text style={styles.welcomeDescription}>
              Thank you for helping your community. View your
              assigned tasks and make a difference.
            </Text>
          </View>

          <View style={styles.organizationDashboardCard}>
            <Text style={styles.emergencyBadgeText}>
              VOLUNTEER SERVICES
            </Text>

            <Text style={styles.emergencyTitle}>
              Your Assigned Tasks
            </Text>

            <Text style={styles.emergencyDescription}>
              View assistance requests assigned to you,
              contact requesters, and update task progress.
            </Text>

            <Button
              title="Open Volunteer Dashboard  →"
              onPress={() => router.push("/volunteer-dashboard")}
              style={styles.emergencyButton}
            />
            <Button
  title="View Your Task History  →"
  variant="secondary"
  onPress={() => router.push("/volunteer-task-history")}
  style={styles.historyButton}
/>
          </View>

          <View style={styles.informationCard}>
            <Text style={styles.informationTitle}>
              Every helping hand matters.
            </Text>

            <Text style={styles.informationDescription}>
              Your time and effort can make a meaningful
              difference in someone's life.
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Connecting People, Resources & Support.
            </Text>

            <Text style={styles.versionText}>
              ResQLink • Volunteer Portal
            </Text>
          </View>
        </ScrollView>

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


  // RELIEF ORGANIZATION HOME
  if (isOrganization) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.header}>
  <Image
    source={require("../assets/images/resqlink-logo-horizontal.png")}
    style={styles.logo}
    resizeMode="contain"
    accessibilityLabel="ResQLink logo"
  />

  <View style={styles.headerActions}>
    <NotificationButton count={unreadCount} />

    <Pressable
      style={styles.avatar}
      onPress={() => router.push("/profile")}
    >
      <Text style={styles.avatarText}>
        {firstName.charAt(0).toUpperCase()}
      </Text>
    </Pressable>
  </View>
</View>

          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeLabel}>
              RELIEF ORGANIZATION PORTAL
            </Text>

            <Text style={styles.welcomeTitle}>
              Welcome, {firstName}!
            </Text>

            <Text style={styles.welcomeDescription}>
              Review assistance requests and coordinate support
              for people in need.
            </Text>
          </View>

          <View style={styles.organizationDashboardCard}>
            <Text style={styles.emergencyBadgeText}>
              ORGANIZATION SERVICES
            </Text>

            <Text style={styles.emergencyTitle}>
              Manage Assistance Requests
            </Text>

            <Text style={styles.emergencyDescription}>
              Review incoming requests, check requester
              information, and respond to people who need help.
            </Text>

            <Button
              title="Open Dashboard  →"
              onPress={() => router.push("/organization-dashboard")}
              style={styles.emergencyButton}
            />

            <View style={styles.organizationActions}>
              <Button
                title="Request History"
                variant="secondary"
                onPress={() => router.push("/organization-history")}
                style={styles.organizationActionButton}
              />

              <Button
                title="Manage Shelters"
                variant="secondary"
                onPress={() => router.push("/organization-shelters")}
                style={styles.organizationActionButton}
              />
            </View>
          </View>

          <View style={styles.informationCard}>
            <Text style={styles.informationTitle}>
              Every response makes a difference.
            </Text>

            <Text style={styles.informationDescription}>
              Your organization helps connect people with
              essential resources and emergency support.
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Connecting People, Resources & Support.
            </Text>

            <Text style={styles.versionText}>
              ResQLink • Organization Portal
            </Text>
          </View>
        </ScrollView>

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



  // CITIZEN HOME
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
  <Image
    source={require("../assets/images/resqlink-logo-horizontal.png")}
    style={styles.logo}
    resizeMode="contain"
    accessibilityLabel="ResQLink logo"
  />

  <View style={styles.headerActions}>
    <NotificationButton count={unreadCount} />

    <Pressable
      style={styles.avatar}
      onPress={() => router.push("/profile")}
    >
      <Text style={styles.avatarText}>
        {firstName.charAt(0).toUpperCase()}
      </Text>
    </Pressable>
  </View>
</View>

        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeLabel}>
            YOUR COMMUNITY SUPPORT PLATFORM
          </Text>

          <Text style={styles.welcomeTitle}>
            Hello, {firstName}!
          </Text>

          <Text style={styles.welcomeDescription}>
            We're here to connect you with the help and
            support you need.
          </Text>
        </View>

        <View style={styles.emergencyCard}>
          <View style={styles.emergencyBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.emergencyBadgeText}>
              EMERGENCY SUPPORT
            </Text>
          </View>

          <Text style={styles.emergencyTitle}>
            Need immediate assistance?
          </Text>

          <Text style={styles.emergencyDescription}>
            Let us know what happened. Connect with
            volunteers and relief organizations.
          </Text>

          <Button
            title="Request Assistance  →"
            onPress={() => router.push("/request-assistance")}
            style={styles.emergencyButton}
          />
        </View>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Quick Access
            </Text>

            <Text style={styles.sectionSubtitle}>
              Explore ResQLink services
            </Text>
          </View>
        </View>

        <View style={styles.serviceGrid}>
          <ServiceCard
            number="01"
            title="My Requests"
            description="Track your emergency assistance requests."
            onPress={() => router.push("/my-requests")}
          />

          <ServiceCard
            number="02"
            title="Find Shelters"
            description="Discover nearby emergency shelters."
            onPress={() => router.push("/find-shelters")}
          />

          <ServiceCard
            number="03"
            title="Accommodation"
            description="Request temporary shelter and accommodation."
            onPress={() => router.push("/accommodation-request")}
          />

          <ServiceCard
            number="04"
            title="My Accommodation Requests"
            description="Find your accommodation requests."
            onPress={() => router.push("/my-accommodation-requests")}
          />
        </View>

        <Pressable
          style={styles.organizationApplicationCard}
          onPress={() => router.push("/organization-application")}
        >
          <View style={styles.organizationIcon}>
            <Ionicons
              name="business-outline"
              size={25}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.organizationContent}>
            <Text style={styles.organizationTitle}>
              Become a Relief Organization
            </Text>

            <Text style={styles.organizationDescription}>
              Apply to join our relief network and help communities in need.
            </Text>
          </View>

          <Ionicons
            name="arrow-forward-circle"
            size={25}
            color={COLORS.accent}
          />
        </Pressable>

        <Pressable
  style={styles.organizationApplicationCard}
  onPress={() => router.push("/volunteer-application")}
>
  <View style={styles.organizationIcon}>
    <Ionicons
      name="hand-left-outline"
      size={25}
      color={COLORS.primary}
    />
  </View>

  <View style={styles.organizationContent}>
    <Text style={styles.organizationTitle}>
      Become a Volunteer
    </Text>
    <Text style={styles.organizationDescription}>
      Join our volunteer network and help people in need.
    </Text>
  </View>

  <Ionicons
    name="arrow-forward-circle"
    size={25}
    color={COLORS.accent}
  />
</Pressable>

{canViewVolunteerApplication && (
  <Pressable
    style={styles.applicationStatusCard}
    onPress={() => router.push("/volunteer-application-status")}
  >
    <View style={styles.applicationStatusIcon}>
      <Ionicons
        name="document-text-outline"
        size={25}
        color={COLORS.primary}
      />
    </View>

    <View style={styles.applicationStatusContent}>
      <Text style={styles.applicationStatusTitle}>
        Volunteer Application Status
      </Text>
      <Text style={styles.applicationStatusDescription}>
        View your application and its approval status.
      </Text>
    </View>

    <Ionicons
      name="chevron-forward"
      size={22}
      color={COLORS.accent}
    />
  </Pressable>
)}

        <Pressable
          style={styles.applicationStatusCard}
          onPress={() => router.push("/organization-application-status")}
        >
          <View style={styles.applicationStatusIcon}>
            <Ionicons
              name="document-text-outline"
              size={25}
              color={COLORS.primary}
            />
          </View>

          <View style={styles.applicationStatusContent}>
            <Text style={styles.applicationStatusTitle}>
              Organization Application
            </Text>

            <Text style={styles.applicationStatusDescription}>
              Check your application status and review updates from administrators.
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={22}
            color={COLORS.accent}
          />
        </Pressable>

        <View style={styles.informationCard}>
          <Text style={styles.informationTitle}>
            A little preparedness goes a long way.
          </Text>

          <Text style={styles.informationDescription}>
            Keep your contact information and location
            details updated so responders can assist you
            more effectively.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Connecting People, Resources & Support.
          </Text>

          <Text style={styles.versionText}>
            ResQLink • Community Support
          </Text>
        </View>
      </ScrollView>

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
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
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    fontFamily: FONTS.bold,
    fontSize: 17,
    color: COLORS.onPrimary,
  },

  welcomeSection: {
    marginTop: SPACING.lg,
    marginBottom: SPACING.lg,
  },

  welcomeLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.accent,
  },

  welcomeTitle: {
    fontFamily: FONTS.heading,
    fontSize: 38,
    color: COLORS.primary,
    marginTop: SPACING.xs,
  },

  welcomeDescription: {
    fontFamily: FONTS.body,
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },

  emergencyCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    shadowColor: "#173B43",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 5,
  },

  adminCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    shadowColor: "#173B43",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 5,
  },

  emergencyBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,255,255,0.13)",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
  },

  statusDot: {
    width: 7,
    height: 7,
    backgroundColor: "#D8BC79",
    borderRadius: RADIUS.full,
    marginRight: SPACING.sm,
  },

  emergencyBadgeText: {
    fontFamily: FONTS.semibold,
    color: COLORS.onPrimary,
    fontSize: 10,
    letterSpacing: 1,
  },

  emergencyTitle: {
    fontFamily: FONTS.heading,
    fontSize: 29,
    lineHeight: 35,
    color: COLORS.white,
    marginTop: SPACING.md,
  },

  emergencyDescription: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    color: "#E5E9E5",
    marginTop: SPACING.sm,
  },

  emergencyButton: {
    backgroundColor: COLORS.accent,
    borderWidth: 0,
    borderRadius: RADIUS.full,
    minHeight: 54,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
    shadowColor: "#102F36",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 4,
  },

  sectionHeader: {
    marginBottom: SPACING.md,
  },

  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 28,
    color: COLORS.text,
  },

  sectionSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 2,
  },

  serviceGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  serviceCard: {
    width: "48%",
    minHeight: 170,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    shadowColor: "#244D55",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 9,
    elevation: 2,
  },

  cardPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },

  serviceIcon: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.md,
  },

  serviceNumber: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.primary,
  },

  serviceTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    color: COLORS.text,
  },

  serviceDescription: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },

  cardArrow: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.accent,
    marginTop: SPACING.sm,
  },

  informationCard: {
    backgroundColor: "#EAE5D7",
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginTop: SPACING.sm,
    borderWidth: 1,
    borderColor: "rgba(36, 77, 64, 0.08)",
  },

  informationTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    color: COLORS.primary,
  },

  informationDescription: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.text,
    marginTop: SPACING.sm,
  },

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

  logoutContainer: {
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },

  logoutButton: {
    minHeight: 50,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surface,
    shadowColor: "#244D55",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },

  organizationIcon: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: "#E8EFED",
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.md,
  },

  organizationContent: {
    flex: 1,
  },

  organizationTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    color: COLORS.primary,
    marginBottom: 4,
  },

  organizationDescription: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.muted,
  },

  applicationStatusCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.md,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },

  applicationStatusIcon: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: "#E8EFED",
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.md,
  },

  applicationStatusContent: {
    flex: 1,
  },

  applicationStatusTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    color: COLORS.primary,
    marginBottom: 4,
  },

  applicationStatusDescription: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.muted,
  },

  adminActionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.md,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },

  adminActionIcon: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: "#E8EFED",
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.md,
  },

  adminActionContent: {
    flex: 1,
  },

  adminActionTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 15,
    color: COLORS.primary,
    marginBottom: 4,
  },

  adminActionDescription: {
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.muted,
  },

  organizationDashboardCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginBottom: SPACING.xl,
    shadowColor: "#173B43",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.16,
    shadowRadius: 14,
    elevation: 5,
  },

  organizationActions: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },

  organizationActionButton: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: SPACING.sm,
  },

  organizationApplicationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.md,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },

adminCardContent: {
  flex: 1,
},

adminCardTitle: {
  fontFamily: FONTS.body,
  fontSize: 15,
  fontWeight: "700",
  color: COLORS.text,
},

adminCardDescription: {
  fontFamily: FONTS.body,
  fontSize: 12,
  color: COLORS.muted,
  marginTop: 4,
  lineHeight: 18,
},
headerActions: {
  flexDirection: "row",
  alignItems: "center",
  gap: SPACING.md,
},

notificationButton: {
  width: 44,
  height: 44,
  borderRadius: RADIUS.full,
  backgroundColor: COLORS.surface,
  borderWidth: 1,
  borderColor: COLORS.border,
  justifyContent: "center",
  alignItems: "center",
},

notificationBadge: {
  position: "absolute",
  top: -4,
  right: -4,
  minWidth: 18,
  height: 18,
  borderRadius: RADIUS.full,
  backgroundColor: COLORS.critical,
  justifyContent: "center",
  alignItems: "center",
  paddingHorizontal: 4,
},
notificationBadgeText: {
  fontFamily: FONTS.bold,
  fontSize: 9,
  color: COLORS.white,
},
historyButton: {
  marginTop: SPACING.sm,
},
});
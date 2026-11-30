import { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

export default function ProfileScreen() {
  const { data: session } = authClient.useSession();
  const [loading, setLoading] = useState(false);

  const user = session?.user;

  const displayName = user?.name ?? "Not available";
  const email = user?.email ?? "Not available";
  const phone = user?.phone ?? "Not provided";

  const roleLabels: Record<string, string> = {
    citizen: "Citizen / Requester",
    organization: "Relief Organization",
    volunteer: "Volunteer",
    administrator: "Administrator",
  };

  const role = user?.role ?? "citizen";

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
      Alert.alert("Error", "Unable to sign out. Please try again.");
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
        <Text style={styles.heading}>My Profile</Text>

        <Text style={styles.subtitle}>
          Your personal account information
        </Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {displayName.charAt(0).toUpperCase()}
            </Text>
          </View>

          <Text style={styles.name}>{displayName}</Text>

          <Text style={styles.role}>
            {roleLabels[role] ?? role}
          </Text>
        </View>

        <View style={styles.detailsCard}>
          <Text style={styles.sectionTitle}>
            Personal Information
          </Text>

          <View style={styles.detailItem}>
            <Text style={styles.label}>Full Name</Text>
            <Text style={styles.value}>{displayName}</Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.detailItem}>
            <Text style={styles.label}>Email Address</Text>
            <Text style={styles.value}>{email}</Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.detailItem}>
            <Text style={styles.label}>Phone Number</Text>
            <Text style={styles.value}>{phone}</Text>
          </View>

          <View style={styles.separator} />

          <View style={styles.detailItem}>
            <Text style={styles.label}>Account Role</Text>
            <Text style={styles.value}>
              {roleLabels[role] ?? role}
            </Text>
          </View>
        </View>

        <Button
          title="Sign Out"
          variant="destructive"
          onPress={handleSignOut}
          loading={loading}
          style={styles.logoutButton}
        />
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 36,
    color: COLORS.primary,
  },

  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: SPACING.xs,
    marginBottom: SPACING.lg,
  },

  profileCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: "center",
    marginBottom: SPACING.lg,
    shadowColor: "#173B43",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.onPrimary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.md,
  },

  avatarText: {
    fontFamily: FONTS.heading,
    fontSize: 36,
    color: COLORS.primary,
  },

  name: {
    fontFamily: FONTS.heading,
    fontSize: 27,
    color: COLORS.onPrimary,
  },

  role: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: "#E5E9E5",
    marginTop: SPACING.xs,
  },

  detailsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  sectionTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 17,
    color: COLORS.primary,
    marginBottom: SPACING.md,
  },

  detailItem: {
    paddingVertical: SPACING.md,
  },

  label: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.muted,
    marginBottom: SPACING.xs,
  },

  value: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.text,
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  logoutButton: {
    marginTop: SPACING.xl,
  },
});

import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  COLORS,
  FONTS,
  SPACING,
  RADIUS,
} from "../../constants/theme";

export default function AccommodationScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>← Back</Text>
        </Pressable>

        <Text style={styles.eyebrow}>
          SHELTER MANAGEMENT
        </Text>

        <Text style={styles.heading}>
          My Accommodation
        </Text>

        <Text style={styles.subtitle}>
          View and manage your temporary shelter requests.
        </Text>

        {/* Information */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>
            Need a safe place to stay?
          </Text>

          <Text style={styles.infoDescription}>
            Explore available emergency shelters and
            request accommodation for yourself and
            your family.
          </Text>

          <Pressable
            onPress={() => router.push("/shelters")}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>
              Explore Shelters  →
            </Text>
          </Pressable>
        </View>

        {/* Request History */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Your Accommodation Requests
          </Text>
        </View>

        <View style={styles.emptyCard}>
          <Text style={styles.emptyIcon}>⌂</Text>

          <Text style={styles.emptyTitle}>
            No Requests Yet
          </Text>

          <Text style={styles.emptyDescription}>
            Your accommodation requests will appear
            here after they are submitted and saved.
          </Text>

          <Pressable
            onPress={() => router.push("/shelters")}
            style={styles.secondaryButton}
          >
            <Text style={styles.secondaryButtonText}>
              Find a Shelter
            </Text>
          </Pressable>
        </View>

        <Text style={styles.note}>
          Request history will be connected to the
          backend API in the integration stage.
        </Text>

        <Text style={styles.footer}>
          ResQLink • Connecting People, Resources & Support
        </Text>
      </ScrollView>
    </SafeAreaView>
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

  backButton: {
    marginBottom: SPACING.lg,
    paddingVertical: SPACING.sm,
    alignSelf: "flex-start",
  },

  backText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.primary,
  },

  eyebrow: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.accent,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 35,
    color: COLORS.primary,
    marginTop: SPACING.sm,
  },

  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.muted,
    marginTop: SPACING.sm,
  },

  infoCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    marginTop: SPACING.lg,
  },

  infoTitle: {
    fontFamily: FONTS.heading,
    fontSize: 27,
    color: COLORS.white,
  },

  infoDescription: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.onPrimary,
    marginTop: SPACING.sm,
  },

  primaryButton: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.full,
    padding: SPACING.md,
    marginTop: SPACING.lg,
    alignItems: "center",
  },

  primaryButtonText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.white,
  },

  sectionHeader: {
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },

  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    color: COLORS.primary,
  },

  emptyCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: "center",
  },

  emptyIcon: {
    fontSize: 42,
    color: COLORS.accent,
  },

  emptyTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 17,
    color: COLORS.primary,
    marginTop: SPACING.md,
  },

  emptyDescription: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: SPACING.sm,
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    marginTop: SPACING.lg,
  },

  secondaryButtonText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.primary,
  },

  note: {
    fontFamily: FONTS.body,
    fontSize: 10,
    lineHeight: 16,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: SPACING.md,
  },

  footer: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: SPACING.xl,
  },
});

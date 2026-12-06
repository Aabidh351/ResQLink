
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { COLORS, FONTS, SPACING, RADIUS } from "../../constants/theme";

export default function TaskDetailsScreen() {
  const router = useRouter();

  // Temporary demo task.
  // Later, this information will come from the backend.
  const task = {
    id: "TASK-001",
    type: "Medical Assistance",
    description:
      "An elderly person needs urgent medical supplies. The family has requested assistance obtaining essential medicines and basic medical supplies.",
    location: "Agrabad, Chattogram",
    peopleCount: 2,
    requester: "Demo Requester",
    phone: "Not available",
    status: "In Progress",
    instructions:
      "Contact the requester before visiting. Confirm the required supplies and follow safety instructions.",
  };

  const handleContact = () => {
    Alert.alert(
      "Contact requester",
      "Contact information is not available in this demo."
    );
  };

  const handleCompletion = () => {
    router.push("/volunteer/task-completion");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.heading}>Task Details</Text>
            <Text style={styles.subtitle}>Review your assigned task</Text>
          </View>
        </View>

        <View style={styles.demoNotice}>
          <Ionicons
            name="information-circle-outline"
            size={19}
            color={COLORS.primary}
          />
          <Text style={styles.demoNoticeText}>
            Demo information — not a real assignment.
          </Text>
        </View>

        <View style={styles.mainCard}>
          <View style={styles.cardTop}>
            <Text style={styles.taskId}>{task.id}</Text>

            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{task.status}</Text>
            </View>
          </View>

          <Text style={styles.taskType}>{task.type}</Text>

          <Text style={styles.sectionTitle}>Request Description</Text>
          <Text style={styles.description}>{task.description}</Text>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Request Information</Text>

          <InfoRow
            icon="location-outline"
            label="Location"
            value={task.location}
          />

          <InfoRow
            icon="people-outline"
            label="People affected"
            value={`${task.peopleCount} people`}
          />

          <InfoRow
            icon="person-outline"
            label="Requester"
            value={task.requester}
          />

          <InfoRow
            icon="call-outline"
            label="Contact"
            value={task.phone}
          />
        </View>

        <View style={styles.instructionsCard}>
          <View style={styles.instructionHeader}>
            <Ionicons
              name="clipboard-outline"
              size={21}
              color={COLORS.primary}
            />
            <Text style={styles.sectionTitle}>Volunteer Instructions</Text>
          </View>

          <Text style={styles.instructionsText}>{task.instructions}</Text>
        </View>

        <View style={styles.progressCard}>
          <Text style={styles.sectionTitle}>Task Progress</Text>

          <View style={styles.progressStep}>
            <View style={styles.completedIcon}>
              <Ionicons name="checkmark" size={15} color={COLORS.white} />
            </View>
            <View style={styles.progressContent}>
              <Text style={styles.progressTitle}>Task accepted</Text>
              <Text style={styles.progressSubtitle}>
                Volunteer accepted the request
              </Text>
            </View>
          </View>

          <View style={styles.progressLine} />

          <View style={styles.progressStep}>
            <View style={styles.currentIcon}>
              <Ionicons name="time-outline" size={15} color={COLORS.white} />
            </View>
            <View style={styles.progressContent}>
              <Text style={styles.progressTitle}>In progress</Text>
              <Text style={styles.progressSubtitle}>
                Assistance is currently underway
              </Text>
            </View>
          </View>

          <View style={styles.progressLine} />

          <View style={styles.progressStep}>
            <View style={styles.pendingIcon}>
              <Ionicons name="ellipse-outline" size={15} color={COLORS.muted} />
            </View>
            <View style={styles.progressContent}>
              <Text style={styles.pendingTitle}>Completed</Text>
              <Text style={styles.progressSubtitle}>
                Awaiting task completion
              </Text>
            </View>
          </View>
        </View>

        <Pressable style={styles.contactButton} onPress={handleContact}>
          <Ionicons name="call-outline" size={19} color={COLORS.primary} />
          <Text style={styles.contactButtonText}>Contact Requester</Text>
        </Pressable>

        <Pressable
          style={styles.completionButton}
          onPress={handleCompletion}
        >
          <Text style={styles.completionButtonText}>
            Proceed to Task Completion
          </Text>
          <Ionicons name="arrow-forward" size={19} color={COLORS.white} />
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  value: string;
}) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={19} color={COLORS.primary} />
      </View>

      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    padding: SPACING.md,
    paddingBottom: SPACING["3xl"],
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.lg,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.md,
  },
  headerText: {
    flex: 1,
  },
  heading: {
    fontFamily: FONTS.heading,
    fontSize: 28,
    color: COLORS.text,
  },
  subtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
  },
  demoNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    marginBottom: SPACING.lg,
  },
  demoNoticeText: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.text,
  },
  mainCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.md,
  },
  taskId: {
    fontFamily: FONTS.medium,
    color: COLORS.muted,
    fontSize: 12,
  },
  statusBadge: {
    backgroundColor: "#C2410C20",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },
  statusText: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.high,
  },
  taskType: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  description: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.lg,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  infoIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.md,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
  },
  infoValue: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.text,
    marginTop: 2,
  },
  instructionsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  instructionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  instructionsText: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 21,
  },
  progressCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  progressStep: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  completedIcon: {
    width: 29,
    height: 29,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.success,
    alignItems: "center",
    justifyContent: "center",
  },
  currentIcon: {
    width: 29,
    height: 29,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.high,
    alignItems: "center",
    justifyContent: "center",
  },
  pendingIcon: {
    width: 29,
    height: 29,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.background,
    alignItems: "center",
    justifyContent: "center",
  },
  progressContent: {
    flex: 1,
  },
  progressTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.text,
  },
  pendingTitle: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.muted,
  },
  progressSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },
  progressLine: {
    width: 2,
    height: 22,
    backgroundColor: COLORS.border,
    marginLeft: 13,
    marginVertical: 3,
  },
  contactButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.lg,
  },
  contactButtonText: {
    fontFamily: FONTS.semibold,
    color: COLORS.primary,
    fontSize: 13,
  },
  completionButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: SPACING.sm,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
  completionButtonText: {
    fontFamily: FONTS.semibold,
    color: COLORS.white,
    fontSize: 13,
  },
});

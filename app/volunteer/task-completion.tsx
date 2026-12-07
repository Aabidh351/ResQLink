import React, { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { COLORS, FONTS, SPACING, RADIUS } from "../../constants/theme";

const CHECKLIST_ITEMS = [
  {
    id: "assistance",
    label: "Requested assistance was delivered",
  },
  {
    id: "requester",
    label: "Requester was informed about completion",
  },
  {
    id: "safety",
    label: "The task area was left safe",
  },
];

export default function TaskCompletionScreen() {
  const router = useRouter();

  const [completedItems, setCompletedItems] = useState<string[]>([]);
  const [report, setReport] = useState("");
  const [evidenceDetails, setEvidenceDetails] = useState("");

  const toggleChecklist = (id: string) => {
    setCompletedItems((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const handleSubmit = () => {
    if (completedItems.length !== CHECKLIST_ITEMS.length) {
      Alert.alert(
        "Checklist incomplete",
        "Please complete all checklist items before submitting."
      );
      return;
    }

    if (!report.trim()) {
      Alert.alert(
        "Report required",
        "Please provide a short completion report."
      );
      return;
    }

    if (!evidenceDetails.trim()) {
      Alert.alert(
        "Evidence details required",
        "Please describe the evidence for this completed task."
      );
      return;
    }

    Alert.alert(
      "Demo submission complete",
      "Your completion report has passed local validation. It has not been sent to the server.",
      [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={COLORS.text}
          />
        </Pressable>

        <Text style={styles.headerTitle}>Complete Task</Text>

        <View style={styles.headerPlaceholder} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.demoBanner}>
          <Ionicons
            name="information-circle-outline"
            size={20}
            color={COLORS.high}
          />
          <Text style={styles.demoText}>
            Demo screen — information is not submitted to the server.
          </Text>
        </View>

        <View style={styles.taskCard}>
          <View style={styles.taskTopRow}>
            <Text style={styles.taskId}>TASK-001</Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>In Progress</Text>
            </View>
          </View>

          <Text style={styles.taskTitle}>Medical Assistance</Text>

          <View style={styles.infoRow}>
            <Ionicons
              name="location-outline"
              size={18}
              color={COLORS.muted}
            />
            <Text style={styles.infoText}>Agrabad, Chattogram</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="people-outline"
              size={18}
              color={COLORS.muted}
            />
            <Text style={styles.infoText}>People requiring assistance: 2</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Completion Checklist</Text>
          <Text style={styles.sectionDescription}>
            Confirm that you have completed each task.
          </Text>

          <View style={styles.checklistCard}>
            {CHECKLIST_ITEMS.map((item) => {
              const isChecked = completedItems.includes(item.id);

              return (
                <Pressable
                  key={item.id}
                  style={styles.checklistItem}
                  onPress={() => toggleChecklist(item.id)}
                >
                  <View
                    style={[
                      styles.checkbox,
                      isChecked && styles.checkboxChecked,
                    ]}
                  >
                    {isChecked && (
                      <Ionicons
                        name="checkmark"
                        size={17}
                        color={COLORS.white}
                      />
                    )}
                  </View>

                  <Text style={styles.checklistLabel}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Completion Report</Text>
          <Text style={styles.sectionDescription}>
            Explain what assistance you provided.
          </Text>

          <TextInput
            style={styles.textArea}
            placeholder="Describe the assistance provided..."
            placeholderTextColor={COLORS.muted}
            multiline
            textAlignVertical="top"
            value={report}
            onChangeText={setReport}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Evidence Details</Text>
          <Text style={styles.sectionDescription}>
            Describe any evidence related to task completion.
          </Text>

          <TextInput
            style={styles.textArea}
            placeholder="Describe the evidence (for example, delivery confirmation)..."
            placeholderTextColor={COLORS.muted}
            multiline
            textAlignVertical="top"
            value={evidenceDetails}
            onChangeText={setEvidenceDetails}
          />

          <View style={styles.evidenceNote}>
            <Ionicons
              name="image-outline"
              size={20}
              color={COLORS.muted}
            />
            <Text style={styles.evidenceNoteText}>
              Photo attachment is not available yet. Actual evidence upload
              can be added after the backend and file-upload flow are confirmed.
            </Text>
          </View>
        </View>

        <Pressable
          style={styles.submitButton}
          onPress={handleSubmit}
        >
          <Ionicons
            name="checkmark-circle-outline"
            size={20}
            color={COLORS.white}
          />
          <Text style={styles.submitButtonText}>
            Submit Completion Report
          </Text>
        </Pressable>

        <Pressable
          style={styles.cancelButton}
          onPress={() => router.back()}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 18,
    color: COLORS.text,
  },
  headerPlaceholder: {
    width: 40,
  },
  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING["2xl"],
  },
  demoBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    backgroundColor: "#FFF3E8",
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.lg,
  },
  demoText: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.high,
  },
  taskCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  taskTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.sm,
  },
  taskId: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.muted,
  },
  statusBadge: {
    backgroundColor: "#FFF3E8",
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  statusText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.high,
  },
  taskTitle: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  infoText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
  },
  section: {
    marginTop: SPACING.xl,
  },
  sectionTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 18,
    color: COLORS.text,
  },
  sectionDescription: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: SPACING.xs,
    marginBottom: SPACING.md,
  },
  checklistCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
  },
  checklistItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.md,
    gap: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  checkbox: {
    width: 23,
    height: 23,
    borderWidth: 1.5,
    borderColor: COLORS.muted,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  checklistLabel: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.text,
  },
  textArea: {
    minHeight: 120,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
  },
  evidenceNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: SPACING.sm,
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
  },
  evidenceNoteText: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.muted,
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    backgroundColor: COLORS.primary,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    marginTop: SPACING.xl,
  },
  submitButtonText: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.white,
  },
  cancelButton: {
    alignItems: "center",
    padding: SPACING.md,
    marginTop: SPACING.sm,
  },
  cancelButtonText: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.muted,
  },
});

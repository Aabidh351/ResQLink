
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { COLORS, FONTS, SPACING, RADIUS } from "../../constants/theme";

type TaskStatus = "Accepted" | "In Progress" | "Completed";

type Task = {
  id: string;
  type: string;
  description: string;
  location: string;
  peopleCount: number;
  status: TaskStatus;
};

const DEMO_TASKS: Task[] = [
  {
    id: "TASK-001",
    type: "Medical Assistance",
    description: "An elderly person needs urgent medical supplies.",
    location: "Agrabad, Chattogram",
    peopleCount: 2,
    status: "In Progress",
  },
  {
    id: "TASK-002",
    type: "Food & Water",
    description: "A family needs drinking water and food supplies.",
    location: "Halishahar, Chattogram",
    peopleCount: 5,
    status: "Accepted",
  },
  {
    id: "TASK-003",
    type: "Rescue",
    description: "Assistance requested for a stranded resident.",
    location: "Panchlaish, Chattogram",
    peopleCount: 1,
    status: "Completed",
  },
];

const FILTERS = ["All", "Accepted", "In Progress", "Completed"];

export default function MyTasksScreen() {
  const router = useRouter();

  const [selectedFilter, setSelectedFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filteredTasks = useMemo(() => {
    return DEMO_TASKS.filter((task) => {
      const matchesFilter =
        selectedFilter === "All" || task.status === selectedFilter;

      const query = search.toLowerCase();

      const matchesSearch =
        task.type.toLowerCase().includes(query) ||
        task.location.toLowerCase().includes(query) ||
        task.id.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [selectedFilter, search]);

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case "Completed":
        return COLORS.success;
      case "In Progress":
        return COLORS.high;
      default:
        return COLORS.accent;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={22} color={COLORS.text} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.heading}>My Tasks</Text>
            <Text style={styles.subtitle}>
              Track your assigned assistance requests
            </Text>
          </View>
        </View>

        {/* Demo Notice */}
        <View style={styles.demoNotice}>
          <Ionicons
            name="information-circle-outline"
            size={19}
            color={COLORS.primary}
          />
          <Text style={styles.demoText}>
            Demo data: These tasks are examples, not live assignments.
          </Text>
        </View>

        {/* Summary */}
        <View style={styles.summary}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{DEMO_TASKS.length}</Text>
            <Text style={styles.summaryLabel}>Total</Text>
          </View>

          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>
              {DEMO_TASKS.filter((t) => t.status === "In Progress").length}
            </Text>
            <Text style={styles.summaryLabel}>In Progress</Text>
          </View>

          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>
              {DEMO_TASKS.filter((t) => t.status === "Completed").length}
            </Text>
            <Text style={styles.summaryLabel}>Completed</Text>
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <Ionicons
            name="search-outline"
            size={20}
            color={COLORS.muted}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search tasks or locations..."
            placeholderTextColor={COLORS.muted}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Filters */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {FILTERS.map((filter) => (
            <Pressable
              key={filter}
              onPress={() => setSelectedFilter(filter)}
              style={[
                styles.filterButton,
                selectedFilter === filter && styles.activeFilter,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  selectedFilter === filter && styles.activeFilterText,
                ]}
              >
                {filter}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Task List */}
        <Text style={styles.sectionTitle}>
          Assigned Tasks ({filteredTasks.length})
        </Text>

        {filteredTasks.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="clipboard-outline"
              size={42}
              color={COLORS.muted}
            />
            <Text style={styles.emptyTitle}>No tasks found</Text>
            <Text style={styles.emptyText}>
              Try another filter or search term.
            </Text>
          </View>
        ) : (
          filteredTasks.map((task) => (
            <Pressable
              key={task.id}
              style={styles.taskCard}
              onPress={() => router.push("/volunteer/task-details")}
            >
              <View style={styles.cardTop}>
                <Text style={styles.taskId}>{task.id}</Text>

                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor:
                        getStatusColor(task.status) + "20",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(task.status) },
                    ]}
                  >
                    {task.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.taskType}>{task.type}</Text>

              <Text style={styles.description}>
                {task.description}
              </Text>

              <View style={styles.detailRow}>
                <Ionicons
                  name="location-outline"
                  size={17}
                  color={COLORS.muted}
                />
                <Text style={styles.detailText}>{task.location}</Text>
              </View>

              <View style={styles.detailRow}>
                <Ionicons
                  name="people-outline"
                  size={17}
                  color={COLORS.muted}
                />
                <Text style={styles.detailText}>
                  {task.peopleCount} people affected
                </Text>
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.demoLabel}>DEMO TASK</Text>
                <Text style={styles.noActionText}>Preview only</Text>
              </View>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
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
    alignItems: "center",
    justifyContent: "center",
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
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    gap: SPACING.sm,
  },
  demoText: {
    flex: 1,
    fontFamily: FONTS.body,
    color: COLORS.text,
    fontSize: 12,
  },
  summary: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    justifyContent: "space-around",
  },
  summaryItem: {
    alignItems: "center",
  },
  summaryNumber: {
    fontFamily: FONTS.bold,
    fontSize: 23,
    color: COLORS.primary,
  },
  summaryLabel: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 13,
    paddingLeft: SPACING.sm,
    color: COLORS.text,
    fontFamily: FONTS.body,
  },
  filters: {
    gap: SPACING.sm,
    paddingBottom: SPACING.lg,
  },
  filterButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeFilter: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontFamily: FONTS.medium,
    color: COLORS.text,
    fontSize: 12,
  },
  activeFilterText: {
    color: COLORS.white,
  },
  sectionTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 18,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  taskCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  taskId: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.muted,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  statusText: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
  },
  taskType: {
    fontFamily: FONTS.semibold,
    fontSize: 17,
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  description: {
    fontFamily: FONTS.body,
    color: COLORS.muted,
    fontSize: 13,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  detailText: {
    fontFamily: FONTS.body,
    color: COLORS.text,
    fontSize: 12,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: SPACING.sm,
    paddingTop: SPACING.md,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  demoLabel: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: COLORS.accent,
  },
  noActionText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.muted,
  },
  emptyState: {
    alignItems: "center",
    padding: SPACING.xl,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
  },
  emptyTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 17,
    color: COLORS.text,
    marginTop: SPACING.md,
  },
  emptyText: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },
});

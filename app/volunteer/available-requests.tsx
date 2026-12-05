import { useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import {
  COLORS,
  FONTS,
  SPACING,
  RADIUS,
} from "../../constants/theme";

// Request categories used by the existing ResQLink client.
const CATEGORIES = [
  "All",
  "Medical Assistance",
  "Food & Water",
  "Rescue",
  "Shelter",
  "Other",
] as const;

type Category = (typeof CATEGORIES)[number];

type AssistanceRequest = {
  id: string;
  type: Exclude<Category, "All">;
  description: string;
  location: string;
  peopleCount: number;
  submittedLabel: string;
};

// Sample records for frontend development only.
// These are not real emergency requests.
const DEMO_REQUESTS: AssistanceRequest[] = [
  {
    id: "demo-001",
    type: "Food & Water",
    description:
      "A family needs drinking water and essential food supplies following an emergency situation.",
    location: "Agrabad, Chattogram",
    peopleCount: 4,
    submittedLabel: "Recently submitted · Demo",
  },
  {
    id: "demo-002",
    type: "Medical Assistance",
    description:
      "An elderly person requires basic medical assistance and support reaching a healthcare facility.",
    location: "Panchlaish, Chattogram",
    peopleCount: 1,
    submittedLabel: "Recently submitted · Demo",
  },
  {
    id: "demo-003",
    type: "Rescue",
    description:
      "A family requires assistance moving to a safer location.",
    location: "Halishahar, Chattogram",
    peopleCount: 3,
    submittedLabel: "Recently submitted · Demo",
  },
  {
    id: "demo-004",
    type: "Shelter",
    description:
      "A family needs temporary accommodation and basic necessities.",
    location: "Double Mooring, Chattogram",
    peopleCount: 5,
    submittedLabel: "Recently submitted · Demo",
  },
  {
    id: "demo-005",
    type: "Other",
    description:
      "A household needs assistance with essential emergency supplies.",
    location: "Nasirabad, Chattogram",
    peopleCount: 2,
    submittedLabel: "Recently submitted · Demo",
  },
];

export default function AvailableRequestsScreen() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<Category>("All");

  const [expandedRequest, setExpandedRequest] =
    useState<string | null>(null);

  // Search and category filtering.
  const filteredRequests = useMemo(() => {
    return DEMO_REQUESTS.filter((request) => {
      const query = search.trim().toLowerCase();

      const matchesSearch =
        request.type.toLowerCase().includes(query) ||
        request.location.toLowerCase().includes(query) ||
        request.description.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === "All" ||
        request.type === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [search, selectedCategory]);

  // Category icon.
  function getCategoryIcon(
    category: AssistanceRequest["type"]
  ): keyof typeof Ionicons.glyphMap {
    switch (category) {
      case "Medical Assistance":
        return "medkit-outline";
      case "Food & Water":
        return "restaurant-outline";
      case "Rescue":
        return "alert-circle-outline";
      case "Shelter":
        return "home-outline";
      default:
        return "help-circle-outline";
    }
  }

  // No assignment is made in demo mode.
  function handleAcceptRequest(request: AssistanceRequest) {
    Alert.alert(
      "Demo Request",
      `This is a sample ${request.type} request.\n\nThe volunteer assignment API has not been connected yet. No task has been accepted.`,
      [{ text: "OK" }]
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons
            name="arrow-back"
            size={19}
            color={COLORS.primary}
          />

          <Text style={styles.backText}>
            Back to Dashboard
          </Text>
        </Pressable>

        {/* Heading */}
        <Text style={styles.eyebrow}>
          VOLUNTEER PORTAL
        </Text>

        <Text style={styles.heading}>
          Available Requests
        </Text>

        <Text style={styles.subtitle}>
          Explore assistance requests and discover
          opportunities to support your community.
        </Text>

        {/* Demo Notice */}
        <View style={styles.demoBanner}>
          <Ionicons
            name="information-circle-outline"
            size={20}
            color={COLORS.primary}
          />

          <Text style={styles.demoBannerText}>
            Demo data only. These are not live
            emergency requests.
          </Text>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons
            name="search-outline"
            size={20}
            color={COLORS.muted}
          />

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by type or location..."
            placeholderTextColor={COLORS.muted}
            style={styles.searchInput}
          />

          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons
                name="close-circle"
                size={20}
                color={COLORS.muted}
              />
            </Pressable>
          )}
        </View>

        {/* Category Filters */}
        <Text style={styles.filterHeading}>
          Filter by assistance type
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          {CATEGORIES.map((category) => {
            const selected = selectedCategory === category;

            return (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.filterChip,
                  selected && styles.selectedFilterChip,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    selected && styles.selectedFilterText,
                  ]}
                >
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Results Header */}
        <View style={styles.resultsHeader}>
          <View>
            <Text style={styles.resultsTitle}>
              Community Requests
            </Text>

            <Text style={styles.resultsSubtitle}>
              Explore opportunities to help
            </Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {filteredRequests.length}
            </Text>
          </View>
        </View>

        {/* Request Cards */}
        {filteredRequests.length > 0 ? (
          filteredRequests.map((request) => {
            const expanded =
              expandedRequest === request.id;

            return (
              <View
                key={request.id}
                style={styles.requestCard}
              >
                {/* Card Header */}
                <View style={styles.cardHeader}>
                  <View style={styles.categoryIcon}>
                    <Ionicons
                      name={getCategoryIcon(request.type)}
                      size={23}
                      color={COLORS.primary}
                    />
                  </View>

                  <View style={styles.demoBadge}>
                    <Text style={styles.demoBadgeText}>
                      DEMO
                    </Text>
                  </View>
                </View>

                {/* Category */}
                <Text style={styles.requestType}>
                  {request.type}
                </Text>

                <Text style={styles.description}>
                  {request.description}
                </Text>

                {/* Location */}
                <View style={styles.detailRow}>
                  <Ionicons
                    name="location-outline"
                    size={17}
                    color={COLORS.accent}
                  />

                  <Text style={styles.detailText}>
                    {request.location}
                  </Text>
                </View>

                {/* People */}
                <View style={styles.detailRow}>
                  <Ionicons
                    name="people-outline"
                    size={17}
                    color={COLORS.accent}
                  />

                  <Text style={styles.detailText}>
                    {request.peopleCount}{" "}
                    {request.peopleCount === 1
                      ? "person"
                      : "people"}{" "}
                    affected
                  </Text>
                </View>

                {/* Submission Label */}
                <Text style={styles.dateText}>
                  {request.submittedLabel}
                </Text>

                {/* Expanded Details */}
                {expanded && (
                  <View style={styles.expandedSection}>
                    <View style={styles.divider} />

                    <Text style={styles.expandedTitle}>
                      Request Information
                    </Text>

                    <Text style={styles.expandedText}>
                      Assistance Type: {request.type}
                    </Text>

                    <Text style={styles.expandedText}>
                      Location: {request.location}
                    </Text>

                    <Text style={styles.expandedText}>
                      People affected: {request.peopleCount}
                    </Text>

                    <Text style={styles.expandedText}>
                      {request.description}
                    </Text>

                    <View style={styles.demoActionNotice}>
                      <Text style={styles.demoActionText}>
                        Assignment functionality will be
                        connected after the volunteer API
                        is available.
                      </Text>
                    </View>

                    <Pressable
                      onPress={() =>
                        handleAcceptRequest(request)
                      }
                      style={styles.acceptButton}
                    >
                      <Text style={styles.acceptButtonText}>
                        Preview Accept Action
                      </Text>
                    </Pressable>
                  </View>
                )}

                {/* Card Footer */}
                <Pressable
                  onPress={() =>
                    setExpandedRequest(
                      expanded ? null : request.id
                    )
                  }
                  style={styles.cardFooter}
                >
                  <Text style={styles.viewDetailsText}>
                    {expanded ? "Hide Details" : "View Details"}
                  </Text>

                  <Ionicons
                    name={expanded ? "chevron-up" : "chevron-down"}
                    size={18}
                    color={COLORS.accent}
                  />
                </Pressable>
              </View>
            );
          })
        ) : (
          /* Empty State */
          <View style={styles.emptyState}>
            <Ionicons
              name="search-outline"
              size={38}
              color={COLORS.accent}
            />

            <Text style={styles.emptyTitle}>
              No Requests Found
            </Text>

            <Text style={styles.emptyDescription}>
              Try another search term or select
              a different assistance category.
            </Text>

            <Pressable
              onPress={() => {
                setSearch("");
                setSelectedCategory("All");
              }}
              style={styles.resetButton}
            >
              <Text style={styles.resetButtonText}>
                Clear Filters
              </Text>
            </Pressable>
          </View>
        )}

        {/* Footer */}
        <Text style={styles.footer}>
          ResQLink • Connecting People, Resources & Support
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

// STYLES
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
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.lg,
  },

  backText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.primary,
    marginLeft: SPACING.sm,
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

  // Demo banner
  demoBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EAE5D7",
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.lg,
  },

  demoBannerText: {
    flex: 1,
    fontFamily: FONTS.medium,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.primary,
    marginLeft: SPACING.sm,
  },

  // Search
  searchContainer: {
    minHeight: 52,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.lg,
  },

  searchInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
    marginLeft: SPACING.sm,
  },

  // Filters
  filterHeading: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.text,
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },

  filterContainer: {
    flexDirection: "row",
    gap: SPACING.sm,
    paddingBottom: SPACING.sm,
  },

  filterChip: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },

  selectedFilterChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  filterText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.text,
  },

  selectedFilterText: {
    color: COLORS.white,
  },

  // Results
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },

  resultsTitle: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    color: COLORS.primary,
  },

  resultsSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },

  countBadge: {
    minWidth: 34,
    height: 34,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.sm,
  },

  countText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.white,
  },

  // Request cards
  requestCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  categoryIcon: {
    width: 45,
    height: 45,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
  },

  demoBadge: {
    backgroundColor: "#EAE5D7",
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },

  demoBadgeText: {
    fontFamily: FONTS.bold,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.primary,
  },

  requestType: {
    fontFamily: FONTS.semibold,
    fontSize: 17,
    color: COLORS.primary,
    marginTop: SPACING.md,
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.muted,
    marginTop: SPACING.sm,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SPACING.md,
  },

  detailText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.text,
    marginLeft: SPACING.sm,
    flex: 1,
  },

  dateText: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    marginTop: SPACING.md,
  },

  // Expanded details
  expandedSection: {
    marginTop: SPACING.md,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginBottom: SPACING.md,
  },

  expandedTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },

  expandedText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },

  demoActionNotice: {
    backgroundColor: "#EAE5D7",
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.sm,
  },

  demoActionText: {
    fontFamily: FONTS.body,
    fontSize: 10,
    lineHeight: 16,
    color: COLORS.primary,
  },

  acceptButton: {
    minHeight: 46,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
    marginTop: SPACING.md,
  },

  acceptButtonText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.onPrimary,
  },

  // Footer
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  viewDetailsText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.primary,
  },

  // Empty state
  emptyState: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: "center",
    marginTop: SPACING.md,
  },

  emptyTitle: {
    fontFamily: FONTS.heading,
    fontSize: 24,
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

  resetButton: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.lg,
  },

  resetButtonText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.primary,
  },

  footer: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: SPACING.lg,
  },

  pressed: {
    opacity: 0.8,
  },
});

import { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { shelters } from "../../data/shelters";
import {
  COLORS,
  FONTS,
  SPACING,
  RADIUS,
} from "../../constants/theme";

type FilterType = "All" | "Available" | "Full";

export default function ShelterListingScreen() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterType>("All");

  const filteredShelters = useMemo(() => {
    return shelters.filter((shelter) => {
      const available = shelter.capacity - shelter.occupied;

      const matchesSearch =
        shelter.name.toLowerCase().includes(search.toLowerCase()) ||
        shelter.area.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" ||
        (filter === "Available" && available > 0) ||
        (filter === "Full" && available === 0);

      return (
        shelter.verificationStatus === "verified" &&
        matchesSearch &&
        matchesFilter
      );
    });
  }, [search, filter]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backText}>{"←"} Back</Text>
        </Pressable>

        <Text style={styles.eyebrow}>SHELTER DISCOVERY</Text>

        <Text style={styles.heading}>
          Find a Safe Place
        </Text>

        <Text style={styles.subtitle}>
          Discover available emergency shelters and
          explore their accommodation facilities.
        </Text>

        {/* Demo Notice */}
        <View style={styles.demoNotice}>
          <Text style={styles.demoText}>
            Demonstration data · Not live shelter availability
          </Text>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>⌕</Text>

          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search by shelter or area..."
            placeholderTextColor={COLORS.muted}
            style={styles.searchInput}
          />
        </View>

        {/* Filters */}
        <View style={styles.filterContainer}>
          {(["All", "Available", "Full"] as FilterType[]).map(
            (item) => (
              <Pressable
                key={item}
                onPress={() => setFilter(item)}
                style={[
                  styles.filterButton,
                  filter === item && styles.selectedFilter,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    filter === item && styles.selectedFilterText,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            )
          )}
        </View>

        {/* Results */}
        <View style={styles.resultHeader}>
          <Text style={styles.sectionTitle}>
            Nearby Shelters
          </Text>

          <Text style={styles.resultCount}>
            {filteredShelters.length} results
          </Text>
        </View>

        {/* Shelter Cards */}
        {filteredShelters.length > 0 ? (
          filteredShelters.map((shelter) => {
            const available =
              shelter.capacity - shelter.occupied;

            const isAvailable = available > 0;

            const percentage =
              (shelter.occupied / shelter.capacity) * 100;

            return (
              <Pressable
                key={shelter.id}
                onPress={() =>
                  router.push(`/shelters/${shelter.id}`)
                }
                style={({ pressed }) => [
                  styles.shelterCard,
                  pressed && styles.pressed,
                ]}
              >
                {/* Card Heading */}
                <View style={styles.cardHeader}>
                  <View style={styles.shelterIcon}>
                    <Text style={styles.shelterIconText}>
                      S
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.availabilityBadge,
                      !isAvailable && styles.fullBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.availabilityText,
                        !isAvailable && styles.fullText,
                      ]}
                    >
                      {isAvailable ? "Available" : "Full"}
                    </Text>
                  </View>
                </View>

                <Text style={styles.shelterName}>
                  {shelter.name}
                </Text>

                <Text style={styles.shelterLocation}>
                  {shelter.area}, Chattogram
                </Text>

                {/* Capacity */}
                <View style={styles.capacityHeader}>
                  <Text style={styles.capacityLabel}>
                    Occupancy
                  </Text>

                  <Text style={styles.capacityValue}>
                    {shelter.occupied}/{shelter.capacity}
                  </Text>
                </View>

                <View style={styles.progressBackground}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${percentage}%`,
                        backgroundColor: isAvailable
                          ? COLORS.success
                          : COLORS.critical,
                      },
                    ]}
                  />
                </View>

                <Text style={styles.availableBeds}>
                  {available} beds available
                </Text>

                {/* Facilities */}
                <View style={styles.facilities}>
                  {shelter.facilities.slice(0, 3).map(
                    (facility) => (
                      <View
                        key={facility}
                        style={styles.facilityChip}
                      >
                        <Text style={styles.facilityText}>
                          {facility}
                        </Text>
                      </View>
                    )
                  )}
                </View>

                <View style={styles.cardFooter}>
                  <Text style={styles.detailsLink}>
                    View Shelter Details
                  </Text>

                  <Text style={styles.arrow}>{"→"}</Text>
                </View>
              </Pressable>
            );
          })
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>
              No shelters found
            </Text>

            <Text style={styles.emptyDescription}>
              Try changing your search or selecting
              another availability filter.
            </Text>
          </View>
        )}

        <Text style={styles.footer}>
          ResQLink · Community Shelter Support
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
    alignSelf: "flex-start",
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
  },

  backText: {
    fontFamily: FONTS.semibold,
    fontSize: 14,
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
    fontSize: 36,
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

  demoNotice: {
    backgroundColor: "#EAE5D7",
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginTop: SPACING.md,
  },

  demoText: {
    fontFamily: FONTS.medium,
    fontSize: 10,
    color: COLORS.text,
  },

  searchContainer: {
    height: 52,
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.lg,
  },

  searchIcon: {
    fontSize: 26,
    color: COLORS.muted,
    marginRight: SPACING.sm,
  },

  searchInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
  },

  filterContainer: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },

  filterButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },

  selectedFilter: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },

  filterText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.text,
  },

  selectedFilterText: {
    color: COLORS.white,
  },

  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: SPACING.xl,
    marginBottom: SPACING.md,
  },

  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    color: COLORS.primary,
  },

  resultCount: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
  },

  shelterCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },

  pressed: {
    opacity: 0.78,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  shelterIcon: {
    width: 43,
    height: 43,
    borderRadius: RADIUS.md,
    backgroundColor: "#EAE5D7",
    justifyContent: "center",
    alignItems: "center",
  },

  shelterIconText: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.primary,
  },

  availabilityBadge: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    backgroundColor: "#E4F0E7",
    borderRadius: RADIUS.full,
  },

  fullBadge: {
    backgroundColor: "#FCE8E5",
  },

  availabilityText: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    color: COLORS.success,
  },

  fullText: {
    color: COLORS.critical,
  },

  shelterName: {
    fontFamily: FONTS.semibold,
    fontSize: 17,
    color: COLORS.text,
    marginTop: SPACING.md,
  },

  shelterLocation: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },

  capacityHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },

  capacityLabel: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.muted,
  },

  capacityValue: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.text,
  },

  progressBackground: {
    height: 7,
    backgroundColor: COLORS.border,
    borderRadius: RADIUS.full,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: RADIUS.full,
  },

  availableBeds: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.success,
    marginTop: SPACING.sm,
  },

  facilities: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: SPACING.xs,
    marginTop: SPACING.md,
  },

  facilityChip: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
  },

  facilityText: {
    fontFamily: FONTS.medium,
    fontSize: 9,
    color: COLORS.text,
  },

  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  detailsLink: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.primary,
  },

  arrow: {
    fontSize: 17,
    color: COLORS.accent,
  },

  emptyState: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: "center",
  },

  emptyTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 16,
    color: COLORS.primary,
  },

  emptyDescription: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: SPACING.sm,
  },

  footer: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: SPACING.lg,
  },
});

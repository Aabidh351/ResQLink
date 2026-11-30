import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { shelters } from "../../data/shelters";
import {
  COLORS,
  FONTS,
  SPACING,
  RADIUS,
} from "../../constants/theme";

export default function ShelterDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const shelter = shelters.find((item) => item.id === id);

  if (!shelter) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>
            Shelter not found
          </Text>

          <Text style={styles.emptyDescription}>
            This shelter may no longer be available.
          </Text>

          <Pressable
            style={styles.backButton}
            onPress={() => router.replace("/shelters")}
          >
            <Text style={styles.backButtonText}>
              Back to shelters
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const availableBeds = shelter.capacity - shelter.occupied;

  const occupancy = Math.round(
    (shelter.occupied / shelter.capacity) * 100
  );

  const isAvailable = availableBeds > 0;

  const handleAccommodation = () => {
    Alert.alert(
      "Accommodation Requests",
      "The accommodation request feature will be developed next. No booking has been submitted."
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Back */}
        <Pressable
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>
            {"←"} Back to shelters
          </Text>
        </Pressable>

        {/* Demo label */}
        <Text style={styles.eyebrow}>
          SHELTER INFORMATION
        </Text>

        <Text style={styles.heading}>
          {shelter.name}
        </Text>

        <Text style={styles.address}>
          {shelter.address}
        </Text>

        <View style={styles.demoNotice}>
          <Text style={styles.demoText}>
            Demonstration record · Not live shelter information
          </Text>
        </View>

        {/* Availability */}
        <View style={styles.availabilityCard}>
          <Text style={styles.cardLabel}>
            CURRENT ACCOMMODATION STATUS
          </Text>

          <Text
            style={[
              styles.availabilityTitle,
              { color: isAvailable ? COLORS.success : COLORS.critical },
            ]}
          >
            {isAvailable ? "Beds Available" : "Currently Full"}
          </Text>

          <View style={styles.bedRow}>
            <View style={styles.bedStat}>
              <Text style={styles.bedNumber}>
                {availableBeds}
              </Text>
              <Text style={styles.bedLabel}>
                Available
              </Text>
            </View>

            <View style={styles.verticalDivider} />

            <View style={styles.bedStat}>
              <Text style={styles.bedNumber}>
                {shelter.occupied}
              </Text>
              <Text style={styles.bedLabel}>
                Occupied
              </Text>
            </View>

            <View style={styles.verticalDivider} />

            <View style={styles.bedStat}>
              <Text style={styles.bedNumber}>
                {shelter.capacity}
              </Text>
              <Text style={styles.bedLabel}>
                Total Capacity
              </Text>
            </View>
          </View>

          <Text style={styles.capacityCaption}>
            Occupancy: {occupancy}%
          </Text>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${occupancy}%`,
                  backgroundColor: isAvailable
                    ? COLORS.success
                    : COLORS.critical,
                },
              ]}
            />
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            About this Shelter
          </Text>

          <Text style={styles.description}>
            {shelter.description}
          </Text>
        </View>

        {/* Facilities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Available Facilities
          </Text>

          <View style={styles.facilityList}>
            {shelter.facilities.map((facility) => (
              <View
                key={facility}
                style={styles.facilityItem}
              >
                <Text style={styles.facilityCheck}>
                  ✓
                </Text>

                <Text style={styles.facilityText}>
                  {facility}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Accommodation Action */}
        <Pressable
          onPress={handleAccommodation}
          disabled={!isAvailable}
          style={[
            styles.requestButton,
            !isAvailable && styles.disabledButton,
          ]}
        >
          <Text style={styles.requestButtonText}>
            {isAvailable
              ? "Request Accommodation  →"
              : "No Available Beds"}
          </Text>
        </Pressable>

        <Text style={styles.disclaimer}>
          This is sample information for interface testing.
          Actual shelter availability must be confirmed
          through the backend before making accommodation decisions.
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
    marginBottom: SPACING.lg,
  },

  backButtonText: {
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
    fontSize: 32,
    color: COLORS.primary,
    marginTop: SPACING.sm,
  },

  address: {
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

  availabilityCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginTop: SPACING.lg,
  },

  cardLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.muted,
  },

  availabilityTitle: {
    fontFamily: FONTS.heading,
    fontSize: 27,
    marginTop: SPACING.sm,
  },

  bedRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },

  bedStat: {
    flex: 1,
    alignItems: "center",
  },

  bedNumber: {
    fontFamily: FONTS.bold,
    fontSize: 22,
    color: COLORS.primary,
  },

  bedLabel: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: SPACING.xs,
  },

  verticalDivider: {
    width: 1,
    backgroundColor: COLORS.border,
  },

  capacityCaption: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.muted,
    marginBottom: SPACING.sm,
  },

  progressBackground: {
    height: 8,
    backgroundColor: COLORS.border,
    borderRadius: RADIUS.full,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: RADIUS.full,
  },

  section: {
    marginTop: SPACING.xl,
  },

  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    color: COLORS.primary,
    marginBottom: SPACING.sm,
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.muted,
  },

  facilityList: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },

  facilityItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.sm,
  },

  facilityCheck: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.success,
    marginRight: SPACING.md,
  },

  facilityText: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.text,
  },

  requestButton: {
    minHeight: 54,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    justifyContent: "center",
    alignItems: "center",
    marginTop: SPACING.xl,
    paddingHorizontal: SPACING.md,
  },

  requestButtonText: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.onPrimary,
  },

  disabledButton: {
    backgroundColor: COLORS.muted,
  },

  disclaimer: {
    fontFamily: FONTS.body,
    fontSize: 10,
    lineHeight: 16,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: SPACING.md,
  },

  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SPACING.xl,
  },

  emptyTitle: {
    fontFamily: FONTS.heading,
    fontSize: 27,
    color: COLORS.primary,
  },

  emptyDescription: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: SPACING.sm,
    textAlign: "center",
  },
});

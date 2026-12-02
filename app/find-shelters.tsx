
import { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";

type Shelter = {
  _id: string;
  name: string;
  address: string;
  totalCapacity: number;
  occupied: number;
  reserved: number;
  availableCapacity: number;
};

export default function FindSheltersScreen() {
  const { data: session } = authClient.useSession();

  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchShelters = useCallback(async () => {
    try {
      setError("");

      const tokenData = await authClient.token();

      if (tokenData.error || !tokenData.data?.token) {
        throw new Error("Unable to authenticate your request.");
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/shelters`,
        {
          headers: {
            Authorization: `Bearer ${tokenData.data.token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load shelters.");
      }

      setShelters(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Load shelters when the screen is opened
  useEffect(() => {
  fetchShelters();
}, [fetchShelters]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchShelters();
  };

  const renderShelter = ({ item }: { item: Shelter }) => (
    <View style={styles.shelterCard}>
      <View style={styles.cardHeader}>
        <View style={styles.shelterIcon}>
          <Text style={styles.shelterIconText}>⌂</Text>
        </View>

        <View style={styles.shelterInfo}>
          <Text style={styles.shelterName}>{item.name}</Text>
          <Text style={styles.shelterAddress}>{item.address}</Text>
        </View>
      </View>

      <View style={styles.capacityContainer}>
        <View>
          <Text style={styles.capacityLabel}>Available spaces</Text>
          <Text style={styles.capacityValue}>
            {item.availableCapacity}
          </Text>
        </View>

        <View style={styles.capacityDivider} />

        <View>
          <Text style={styles.capacityLabel}>Total capacity</Text>
          <Text style={styles.capacityValue}>
            {item.totalCapacity}
          </Text>
        </View>
      </View>

      <View style={styles.availabilityTrack}>
        <View
          style={[
            styles.availabilityFill,
            {
              width: `${
                item.totalCapacity > 0
                  ? (item.availableCapacity / item.totalCapacity) * 100
                  : 0
              }%`,
            },
          ]}
        />
      </View>

      <Text style={styles.availabilityText}>
        {item.availableCapacity > 0
          ? "Space available"
          : "Currently full"}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={shelters}
        keyExtractor={(item) => item._id}
        renderItem={renderShelter}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLORS.primary}
          />
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.eyebrow}>FIND SUPPORT</Text>
            <Text style={styles.heading}>Find Shelters</Text>
            <Text style={styles.description}>
              Explore verified shelters and check available accommodation.
            </Text>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator
              size="large"
              color={COLORS.primary}
              style={styles.loader}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>⌂</Text>
              <Text style={styles.emptyTitle}>
                {error ? "Unable to load shelters" : "No shelters available"}
              </Text>
              <Text style={styles.emptyDescription}>
                {error || "There are no verified shelters available right now. Please check again later."}
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  listContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
    flexGrow: 1,
  },

  header: {
    marginBottom: SPACING.lg,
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
    marginTop: 4,
  },

  description: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },

  shelterCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.md,
    elevation: 2,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 7,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  shelterIcon: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: "#EAE5D7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },

  shelterIconText: {
    fontSize: 27,
    color: COLORS.primary,
  },

  shelterInfo: {
    flex: 1,
  },

  shelterName: {
    fontFamily: FONTS.semibold,
    fontSize: 16,
    color: COLORS.text,
  },

  shelterAddress: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 4,
    lineHeight: 16,
  },

  capacityContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },

  capacityLabel: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
  },

  capacityValue: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    color: COLORS.primary,
    marginTop: 2,
  },

  capacityDivider: {
    width: 1,
    height: 36,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.xl,
  },

  availabilityTrack: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: RADIUS.full,
    overflow: "hidden",
  },

  availabilityFill: {
    height: "100%",
    backgroundColor: COLORS.success,
    borderRadius: RADIUS.full,
  },

  availabilityText: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    color: COLORS.success,
    marginTop: SPACING.sm,
  },

  loader: {
    marginTop: SPACING.xl * 2,
  },

  emptyContainer: {
    alignItems: "center",
    padding: SPACING.xl,
    marginTop: SPACING.xl,
  },

  emptyIcon: {
    fontSize: 48,
    color: COLORS.accent,
  },

  emptyTitle: {
    fontFamily: FONTS.heading,
    fontSize: 23,
    color: COLORS.primary,
    marginTop: SPACING.md,
  },

  emptyDescription: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    textAlign: "center",
    lineHeight: 19,
    marginTop: SPACING.sm,
  },
});

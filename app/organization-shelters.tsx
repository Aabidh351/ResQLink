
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
import { router } from "expo-router";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

type Shelter = {
  _id: string;
  name: string;
  address: string;
  totalCapacity: number;
  occupied: number;
  reserved: number;
  availableCapacity: number;
  verificationStatus: "pending" | "verified" | "rejected";
};

export default function OrganizationSheltersScreen() {
  const [shelters, setShelters] = useState<Shelter[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchShelters = useCallback(async () => {
    try {
      setError("");

      const { data: tokenData, error: tokenError } =
        await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Unable to authenticate your request.");
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/shelters/my-shelters`,
        {
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load your shelters.");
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

  useEffect(() => {
    fetchShelters();
  }, [fetchShelters]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchShelters();
  };

  const renderShelter = ({ item }: { item: Shelter }) => {
    const statusStyles = {
      pending: styles.pendingBadge,
      verified: styles.verifiedBadge,
      rejected: styles.rejectedBadge,
    };

    const statusTextStyles = {
      pending: styles.pendingText,
      verified: styles.verifiedText,
      rejected: styles.rejectedText,
    };

    return (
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

        <View style={styles.capacityRow}>
          <View>
            <Text style={styles.capacityLabel}>Available</Text>
            <Text style={styles.capacityValue}>
              {item.availableCapacity}
            </Text>
          </View>

          <View>
            <Text style={styles.capacityLabel}>Occupied</Text>
            <Text style={styles.capacityValue}>{item.occupied}</Text>
          </View>

          <View>
            <Text style={styles.capacityLabel}>Total</Text>
            <Text style={styles.capacityValue}>
              {item.totalCapacity}
            </Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.statusLabel}>Verification status</Text>

          <View style={statusStyles[item.verificationStatus]}>
            <Text style={statusTextStyles[item.verificationStatus]}>
              {item.verificationStatus.toUpperCase()}
            </Text>
          </View>
        </View>
      </View>
    );
  };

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
            <Text style={styles.eyebrow}>ORGANIZATION</Text>
            <Text style={styles.heading}>Manage Shelters</Text>
            <Text style={styles.description}>
              View and manage the shelters registered by your organization.
            </Text>

            <Button
              title="Add New Shelter  →"
              onPress={() => router.push("/add-shelter")}
              style={styles.addButton}
            />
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
                {error ? "Unable to load shelters" : "No shelters yet"}
              </Text>
              <Text style={styles.emptyDescription}>
                {error ||
                  "You haven't registered any shelters yet. Add your first shelter to get started."}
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
    fontSize: 34,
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

  addButton: {
    marginTop: SPACING.md,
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
    width: 46,
    height: 46,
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

  capacityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#F3F0E8",
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginTop: SPACING.lg,
  },

  capacityLabel: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
  },

  capacityValue: {
    fontFamily: FONTS.heading,
    fontSize: 23,
    color: COLORS.primary,
    marginTop: 3,
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: SPACING.md,
  },

  statusLabel: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
  },

  pendingBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },

  pendingText: {
    fontFamily: FONTS.bold,
    fontSize: 9,
    color: "#92400E",
  },

  verifiedBadge: {
    backgroundColor: "#DCFCE7",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },

  verifiedText: {
    fontFamily: FONTS.bold,
    fontSize: 9,
    color: "#166534",
  },

  rejectedBadge: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: RADIUS.full,
  },

  rejectedText: {
    fontFamily: FONTS.bold,
    fontSize: 9,
    color: "#991B1B",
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
    fontSize: 24,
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

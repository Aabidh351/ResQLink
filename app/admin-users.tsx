
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";

type UserRole =
  | "citizen"
  | "volunteer"
  | "organization"
  | "administrator";

type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
  createdAt: string;
};

type RoleFilter = "all" | UserRole;

const ROLES: {
  value: UserRole;
  label: string;
  color: string;
}[] = [
  { value: "citizen", label: "Citizen", color: "#77715E" },
  { value: "volunteer", label: "Volunteer", color: "#48778A" },
  { value: "organization", label: "Organization", color: "#765A83" },
  { value: "administrator", label: "Administrator", color: COLORS.primary },
];

const roleMeta = (role: UserRole) =>
  ROLES.find((item) => item.value === role) ?? ROLES[0];

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "?";

export default function AdminUsers() {
  const { data: session } = authClient.useSession();
  const myId = session?.user.id;

  const [users, setUsers] = useState<User[] | null>(null);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Record<string, UserRole>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [roleUser, setRoleUser] = useState<User | null>(null);
  const [success, setSuccess] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const fetchUsers = async (search = "") => {
    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Unable to authenticate your request.");
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/admin/users?q=${encodeURIComponent(search)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load users.");
      }

      setUsers(data);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load users."
      );
      setUsers((previous) => previous ?? []);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers(query);
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const counts = useMemo(() => {
    const result: Record<UserRole, number> = {
      citizen: 0,
      volunteer: 0,
      organization: 0,
      administrator: 0,
    };

    users?.forEach((user) => {
      if (user.role in result) {
        result[user.role]++;
      }
    });

    return result;
  }, [users]);

  const filteredUsers = useMemo(() => {
    if (roleFilter === "all") return users ?? [];

    return (users ?? []).filter(
      (user) => user.role === roleFilter
    );
  }, [users, roleFilter]);

  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);

const paginatedUsers = useMemo(() => {
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  return filteredUsers.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );
}, [filteredUsers, currentPage]);

useEffect(() => {
  setCurrentPage(1);
}, [query, roleFilter]);

useEffect(() => {
  if (totalPages > 0 && currentPage > totalPages) {
    setCurrentPage(totalPages);
  }
}, [currentPage, totalPages]);

  const updateRole = async (user: User) => {
    const role = selected[user.id];

    if (!role || role === user.role || user.id === myId || savingId) {
      return;
    }

    setSavingId(user.id);
    setError("");
    setSuccess("");

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Unable to authenticate your request.");
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/admin/users/${user.id}/role`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update user role.");
      }

      setUsers((previous) =>
        previous?.map((item) =>
          item.id === user.id ? { ...item, role } : item
        ) ?? null
      );

      setSelected((previous) => {
    const next = { ...previous };
    delete next[user.id];
    return next;
  });

  setSuccess(`${user.name}'s role was updated successfully.`);
} catch (err) {
  setSuccess("");
  setError(
    err instanceof Error ? err.message : "Unable to update user role."
  );
} finally {
  setSavingId(null);
}
  };

  if (users === null) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading users...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["bottom"]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.eyebrow}>
            <View style={styles.eyebrowDot} />
            <Text style={styles.eyebrowText}>ADMINISTRATION</Text>
          </View>

          <Text style={styles.title}>User Management</Text>

          <Text style={styles.subtitle}>
            Manage your ResQLink community, assign user roles,
            and keep access permissions under control.
          </Text>
        </View>

        {/* Total Registered */}
        <View style={styles.overviewCard}>
          <View style={styles.overviewContent}>
            <Text style={styles.overviewLabel}>
              TOTAL REGISTERED USERS
            </Text>

            <Text style={styles.overviewCount}>{users.length}</Text>

            <View style={styles.overviewFooter}>
              <Ionicons
                name="people-outline"
                size={15}
                color={COLORS.onPrimary}
              />
              <Text style={styles.overviewFooterText}>
                Members in the ResQLink community
              </Text>
            </View>
          </View>

          <View style={styles.overviewIcon}>
            <Ionicons
              name="people"
              size={30}
              color={COLORS.onPrimary}
            />
          </View>

          <View style={styles.overviewDecoration} />
        </View>

        {/* Role Filters */}
<View style={styles.filterSection}>
  <Text style={styles.filterTitle}>FILTER BY ROLE</Text>

  <View style={styles.filterList}>
    {[
      { value: "all", label: "All Users", count: users.length },
      { value: "citizen", label: "Citizens", count: counts.citizen },
      {
        value: "volunteer",
        label: "Volunteers",
        count: counts.volunteer,
      },
      {
        value: "organization",
        label: "Organizations",
        count: counts.organization,
      },
      {
        value: "administrator",
        label: "Admins",
        count: counts.administrator,
      },
    ].map((filter) => {
      const active = roleFilter === filter.value;

      return (
        <Pressable
          key={filter.value}
          onPress={() => setRoleFilter(filter.value as RoleFilter)}
          style={[
            styles.filterChip,
            active && styles.filterChipActive,
          ]}
        >
          <Text
            style={[
              styles.filterChipText,
              active && styles.filterChipTextActive,
            ]}
          >
            {filter.label}
          </Text>

          <Text
            style={[
              styles.filterChipCount,
              active && styles.filterChipCountActive,
            ]}
          >
            {filter.count}
          </Text>
        </Pressable>
      );
    })}
  </View>
</View>

        {/* Directory */}
        <View style={styles.directorySection}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>USER DIRECTORY</Text>
            <Text style={styles.sectionMeta}>
              {filteredUsers.length}{" "}
              {filteredUsers.length === 1 ? "member" : "members"}
            </Text>
          </View>

          <View style={styles.searchBox}>
            <Ionicons
              name="search-outline"
              size={20}
              color={COLORS.muted}
            />

            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or email..."
              placeholderTextColor={COLORS.muted}
              autoCapitalize="none"
              value={query}
              onChangeText={setQuery}
            />

            {query.length > 0 && (
              <Pressable onPress={() => setQuery("")} hitSlop={10}>
                <Ionicons
                  name="close-circle"
                  size={19}
                  color={COLORS.muted}
                />
              </Pressable>
            )}
          </View>
        </View>

        {!!success && (
  <View style={styles.successBox}>
    <Ionicons
      name="checkmark-circle"
      size={19}
      color={COLORS.success}
    />
    <Text style={styles.successText}>{success}</Text>
  </View>
)}

        {/* Error */}
        {!!error && (
          <View style={styles.errorBox}>
            <Ionicons
              name="alert-circle-outline"
              size={19}
              color={COLORS.critical}
            />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* User Table */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tableScroll}
        >
          <View style={styles.table}>
            <View style={styles.tableHeader}>
              {[
                ["USER", 190],
                ["EMAIL ADDRESS", 225],
                ["ROLE", 190],
                ["JOINED", 125],
                ["ACTION", 115],
              ].map(([label, width]) => (
                <Text
                  key={String(label)}
                  style={[styles.columnHeading, { width: Number(width) }]}
                >
                  {label}
                </Text>
              ))}
            </View>

            {filteredUsers.length === 0 ? (
              <View style={styles.emptyState}>
                <View style={styles.emptyIcon}>
                  <Ionicons
                    name="people-outline"
                    size={30}
                    color={COLORS.muted}
                  />
                </View>
                <Text style={styles.emptyTitle}>No users found</Text>
                <Text style={styles.emptyText}>
                  Try another name, email address, or role filter.
                </Text>
              </View>
            ) : (
              paginatedUsers.map((user, index) => {
                const isMe = user.id === myId;
                const value = selected[user.id] ?? user.role;
                const changed = value !== user.role;
                const isSaving = savingId === user.id;
                const canUpdate = changed && !isMe && !savingId;
                const meta = roleMeta(value);
                const originalMeta = roleMeta(user.role);

                return (
                  <View
                    key={user.id}
                    style={[
                      styles.tableRow,
                      {
                        backgroundColor: changed
                          ? "#EEF1E7"
                          : index % 2
                            ? "#FAF8F1"
                            : COLORS.surface,
                        borderLeftWidth: changed ? 3 : 0,
                        borderLeftColor: COLORS.primary,
                      },
                    ]}
                  >
                    {/* User */}
                    <View style={[styles.userColumn, { width: 190 }]}>
                      {user.image ? (
                        <Image
                          source={{ uri: user.image }}
                          style={styles.avatar}
                        />
                      ) : (
                        <View
                          style={[
                            styles.avatar,
                            { backgroundColor: originalMeta.color + "20" },
                          ]}
                        >
                          <Text
                            style={[
                              styles.avatarText,
                              { color: originalMeta.color },
                            ]}
                          >
                            {initials(user.name || "")}
                          </Text>
                        </View>
                      )}

                      <View style={styles.userNameContainer}>
                        <Text numberOfLines={1} style={styles.userName}>
                          {user.name || "Unnamed user"}
                        </Text>

                        {isMe && (
                          <Text style={styles.youBadge}>YOU</Text>
                        )}
                      </View>
                    </View>

                    {/* Email */}
                    <Text
                      numberOfLines={1}
                      style={[styles.emailText, { width: 225 }]}
                    >
                      {user.email}
                    </Text>

                    {/* Role Selector */}
                    <View style={{ width: 190, paddingRight: 12 }}>
                      <Pressable
                        disabled={isMe || !!savingId}
                        onPress={() => setRoleUser(user)}
                        style={[
                          styles.roleSelector,
                          {
                            borderColor: meta.color + "55",
                            backgroundColor: meta.color + "0D",
                            opacity: isMe ? 0.65 : 1,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.legendDot,
                            { backgroundColor: meta.color },
                          ]}
                        />
                        <Text
                          numberOfLines={1}
                          style={[
                            styles.roleSelectorText,
                            { color: meta.color },
                          ]}
                        >
                          {meta.label}
                        </Text>
                        {!isMe && (
                          <Ionicons
                            name="chevron-down"
                            size={16}
                            color={meta.color}
                          />
                        )}
                      </Pressable>
                    </View>

                    {/* Joined */}
                    <View style={[styles.dateColumn, { width: 125 }]}>
                      <Ionicons
                        name="calendar-outline"
                        size={14}
                        color={COLORS.muted}
                      />
                      <Text style={styles.dateText}>
                        {user.createdAt
                          ? formatDate(user.createdAt)
                          : "—"}
                      </Text>
                    </View>

                    {/* Update */}
                    <View style={{ width: 115, paddingRight: 12 }}>
                      <Pressable
                        disabled={!canUpdate}
                        onPress={() => updateRole(user)}
                        style={[
                          styles.updateButton,
                          {
                            backgroundColor: canUpdate
                              ? COLORS.primary
                              : "#E8E5DC",
                          },
                        ]}
                      >
                        {isSaving ? (
                          <ActivityIndicator
                            size="small"
                            color={COLORS.onPrimary}
                          />
                        ) : (
                          <>
                            <Ionicons
                              name={
                                changed
                                  ? "checkmark-circle"
                                  : "checkmark-circle-outline"
                              }
                              size={16}
                              color={
                                canUpdate
                                  ? COLORS.onPrimary
                                  : COLORS.muted
                              }
                            />
                            <Text
                              style={[
                                styles.updateText,
                                {
                                  color: canUpdate
                                    ? COLORS.onPrimary
                                    : COLORS.muted,
                                },
                              ]}
                            >
                              Update
                            </Text>
                          </>
                        )}
                      </Pressable>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </ScrollView>
                {totalPages > 1 && (
          <View style={styles.pagination}>
            <Pressable
              onPress={() => setCurrentPage((page) => page - 1)}
              disabled={currentPage === 1}
              style={[
                styles.paginationButton,
                currentPage === 1 && styles.paginationButtonDisabled,
              ]}
            >
              <Ionicons
                name="chevron-back"
                size={17}
                color={currentPage === 1 ? COLORS.muted : COLORS.primary}
              />
              <Text
                style={[
                  styles.paginationButtonText,
                  currentPage === 1 && styles.paginationTextDisabled,
                ]}
              >
                Previous
              </Text>
            </Pressable>

            <Text style={styles.paginationInfo}>
              {currentPage} / {totalPages}
            </Text>

            <Pressable
              onPress={() => setCurrentPage((page) => page + 1)}
              disabled={currentPage === totalPages}
              style={[
                styles.paginationButton,
                currentPage === totalPages && styles.paginationButtonDisabled,
              ]}
            >
              <Text
                style={[
                  styles.paginationButtonText,
                  currentPage === totalPages && styles.paginationTextDisabled,
                ]}
              >
                Next
              </Text>
              <Ionicons
                name="chevron-forward"
                size={17}
                color={currentPage === totalPages ? COLORS.muted : COLORS.primary}
              />
            </Pressable>
          </View>
        )}

        <View style={styles.footer}>
          <Ionicons
            name="information-circle-outline"
            size={17}
            color={COLORS.muted}
          />
          <Text style={styles.footerText}>
            Swipe horizontally to view all columns. Your own role cannot be modified.
          </Text>
        </View>
      </ScrollView>

      {/* Role Selection Modal */}
      <Modal
        visible={!!roleUser}
        transparent
        animationType="fade"
        onRequestClose={() => setRoleUser(null)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setRoleUser(null)}
        >
          <Pressable
            style={styles.modalCard}
            onPress={(event) => event.stopPropagation()}
          >
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Change user role</Text>
                <Text style={styles.modalSubtitle}>
                  {roleUser?.name}
                </Text>
              </View>

              <Pressable onPress={() => setRoleUser(null)} hitSlop={10}>
                <Ionicons
                  name="close-circle"
                  size={25}
                  color={COLORS.muted}
                />
              </Pressable>
            </View>

            {ROLES.map((role) => {
              const currentValue = roleUser
                ? selected[roleUser.id] ?? roleUser.role
                : null;
              const active = currentValue === role.value;

              return (
                <Pressable
                  key={role.value}
                  onPress={() => {
                    if (roleUser) {
                      setSelected((previous) => ({
                        ...previous,
                        [roleUser.id]: role.value,
                      }));
                    }
                    setRoleUser(null);
                  }}
                  style={[
                    styles.modalRole,
                    active && styles.modalRoleActive,
                  ]}
                >
                  <View
                    style={[
                      styles.legendDot,
                      { backgroundColor: role.color },
                    ]}
                  />
                  <Text style={styles.modalRoleText}>{role.label}</Text>
                  {active && (
                    <Ionicons
                      name="checkmark-circle"
                      size={20}
                      color={COLORS.primary}
                    />
                  )}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    marginTop: 20,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: SPACING.xl,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: SPACING.md,
    color: COLORS.muted,
    fontFamily: FONTS.body,
    fontSize: 14,
  },

  /* Header */
  header: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.lg,
  },
  eyebrow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  eyebrowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
    marginRight: 9,
  },
  eyebrowText: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 2,
    color: COLORS.muted,
  },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 39,
    lineHeight: 47,
    color: COLORS.text,
  },
  subtitle: {
    marginTop: SPACING.xs,
    maxWidth: 330,
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.muted,
  },

  /* Overview Card */
  overviewCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    minHeight: 155,
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    overflow: "hidden",
    elevation: 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
  },
  overviewContent: {
    flex: 1,
    zIndex: 1,
  },
  overviewLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1.6,
    color: "#D4DCCF",
  },
  overviewCount: {
    marginTop: 5,
    fontFamily: FONTS.heading,
    fontSize: 48,
    lineHeight: 55,
    color: COLORS.onPrimary,
  },
  overviewFooter: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  overviewFooterText: {
    marginLeft: 7,
    fontFamily: FONTS.body,
    fontSize: 11,
    color: "#D4DCCF",
  },
  overviewIcon: {
    width: 62,
    height: 62,
    borderRadius: RADIUS.lg,
    backgroundColor: "rgba(241,232,214,0.13)",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  overviewDecoration: {
    position: "absolute",
    width: 170,
    height: 170,
    borderRadius: 85,
    right: -65,
    bottom: -105,
    borderWidth: 1,
    borderColor: "rgba(241,232,214,0.15)",
  },

  /* Role Filters */
  filterSection: {
    marginBottom: SPACING.xl,
  },
  filterTitle: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: COLORS.muted,
  },
  filterList: {
  paddingHorizontal: SPACING.lg,
  flexDirection: "row",
  flexWrap: "wrap",
  gap: SPACING.sm,
},
  filterChip: {
    minHeight: 40,
    paddingHorizontal: 13,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.text,
  },
  filterChipTextActive: {
    color: COLORS.onPrimary,
  },
  filterChipCount: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    color: COLORS.muted,
  },
  filterChipCountActive: {
    color: COLORS.onPrimary,
  },

  /* Directory */
  directorySection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
  },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    letterSpacing: 1.5,
    color: COLORS.text,
  },
  sectionMeta: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
  },
  searchBox: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  searchInput: {
    flex: 1,
    marginLeft: SPACING.sm,
    paddingVertical: SPACING.md,
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
  },

  /* Error */
  errorBox: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.md,
    padding: SPACING.md,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: "#F2C9C3",
    backgroundColor: "#FEF2F0",
  },
  errorText: {
    flex: 1,
    marginLeft: SPACING.sm,
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.critical,
  },

  /* Table */
  tableScroll: {
    paddingHorizontal: SPACING.lg,
  },
  table: {
    width: 860,
    overflow: "hidden",
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  tableHeader: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: SPACING.md,
    backgroundColor: "#EDE8DC",
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  columnHeading: {
    fontFamily: FONTS.semibold,
    fontSize: 9,
    letterSpacing: 1,
    color: COLORS.muted,
  },
  tableRow: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: SPACING.md,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  userColumn: {
    flexDirection: "row",
    alignItems: "center",
    paddingRight: SPACING.sm,
  },
  avatar: {
    width: 39,
    height: 39,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.sm,
  },
  avatarText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
  },
  userNameContainer: {
    flex: 1,
  },
  userName: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.text,
  },
  youBadge: {
    alignSelf: "flex-start",
    overflow: "hidden",
    marginTop: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    color: COLORS.onPrimary,
    fontFamily: FONTS.bold,
    fontSize: 8,
    letterSpacing: 1,
  },
  emailText: {
    paddingRight: SPACING.sm,
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
  },
  roleSelector: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.sm,
    borderWidth: 1,
    borderRadius: RADIUS.md,
  },
  roleSelectorText: {
    flex: 1,
    marginHorizontal: 7,
    fontFamily: FONTS.semibold,
    fontSize: 11,
  },
  dateColumn: {
    flexDirection: "row",
    alignItems: "center",
  },
  dateText: {
    marginLeft: 6,
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.text,
  },
  updateButton: {
    height: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: RADIUS.full,
    paddingHorizontal: 8,
  },
  updateText: {
    marginLeft: 5,
    fontFamily: FONTS.semibold,
    fontSize: 10,
  },

  /* Empty State */
  emptyState: {
    alignItems: "center",
    paddingVertical: SPACING["3xl"],
    paddingHorizontal: SPACING.lg,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#EDE8DC",
    marginBottom: SPACING.md,
  },
  emptyTitle: {
    fontFamily: FONTS.heading,
    fontSize: 21,
    color: COLORS.text,
  },
  emptyText: {
    marginTop: 4,
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    textAlign: "center",
  },

  /* Footer */
  footer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
  },
  footerText: {
    flex: 1,
    marginLeft: SPACING.sm,
    fontFamily: FONTS.body,
    fontSize: 11,
    lineHeight: 18,
    color: COLORS.muted,
  },

  /* Role Modal */
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    padding: SPACING.lg,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  modalCard: {
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.surface,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: SPACING.md,
  },
  modalTitle: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    color: COLORS.text,
  },
  modalSubtitle: {
    marginTop: 3,
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
  },
  modalRole: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.md,
    marginTop: 5,
  },
  modalRoleActive: {
    backgroundColor: "#EEF1E7",
  },
  modalRoleText: {
    flex: 1,
    marginLeft: SPACING.md,
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: COLORS.text,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  successBox: {
  marginHorizontal: SPACING.lg,
  marginBottom: SPACING.md,
  padding: SPACING.md,
  flexDirection: "row",
  alignItems: "center",
  borderRadius: RADIUS.md,
  borderWidth: 1,
  borderColor: "#B7DCC2",
  backgroundColor: "#EDF7EF",
},
successText: {
  flex: 1,
  marginLeft: SPACING.sm,
  fontFamily: FONTS.medium,
  fontSize: 12,
  color: COLORS.success,
},
pagination: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: SPACING.lg,
  marginHorizontal: SPACING.lg,
  marginTop: SPACING.md,
  marginBottom: SPACING.md,
},

paginationButton: {
  minHeight: 40,
  paddingHorizontal: SPACING.md,
  borderRadius: RADIUS.md,
  borderWidth: 1,
  borderColor: COLORS.border,
  backgroundColor: COLORS.surface,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 5,
},

paginationButtonDisabled: {
  opacity: 0.45,
},

paginationButtonText: {
  fontFamily: FONTS.semibold,
  fontSize: 11,
  color: COLORS.primary,
},

paginationTextDisabled: {
  color: COLORS.muted,
},

paginationInfo: {
  fontFamily: FONTS.semibold,
  fontSize: 12,
  color: COLORS.text,
},
});

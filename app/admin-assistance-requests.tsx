import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";

type RequestStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "in-progress"
  | "completed"
  | "cancelled";

type Person = {
  name?: string;
  email?: string;
  phone?: string;
};

type StatusHistoryEntry = {
  from: RequestStatus | null;
  to: RequestStatus;
  changedBy: string;
  changedByRole: string;
  changedAt: string;
  action?: "created" | "status_changed" | "volunteer_assigned" | "archived";
  volunteerId?: string;
  volunteerName?: string;
};

type AssistanceRequest = {
  _id: string;
  requester?: Person;
  type: string;
  description: string;
  location: string;
  peopleCount: number;
  status: RequestStatus;
  organizationId?: string | null;
  assignedVolunteerId?: string | null;
  assignedVolunteerName?: string | null;
  organization?: Person | null;
  assignedVolunteer?: Person | null;
  createdAt: string;
  assignedAt?: string | null;
  isDeleted?: boolean;
  statusHistory?: StatusHistoryEntry[];
};

type RequestFilter = "all" | "active" | "deleted";

const STATUS_META: Record<
  RequestStatus,
  { label: string; color: string }
> = {
  pending: { label: "Pending", color: "#A16207" },
  accepted: { label: "Accepted", color: "#48778A" },
  rejected: { label: "Rejected", color: COLORS.critical },
  "in-progress": { label: "In Progress", color: "#765A83" },
  completed: { label: "Completed", color: COLORS.success },
  cancelled: { label: "Cancelled", color: COLORS.muted },
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function AdminAssistanceRequests() {
  const [requests, setRequests] = useState<AssistanceRequest[] | null>(null);
  const [filter, setFilter] = useState<RequestFilter>("all");
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [selectedRequest, setSelectedRequest] =
  useState<AssistanceRequest | null>(null);
const [savingStatus, setSavingStatus] = useState(false);
const [historyRequest, setHistoryRequest] =
  useState<AssistanceRequest | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
const ITEMS_PER_PAGE = 10;

  const fetchRequests = async () => {
    try {
      setRefreshing(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Unable to authenticate your request.");
      }

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/assistance/admin/all`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load assistance requests."
        );
      }

      setRequests(data.requests ?? []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load assistance requests."
      );

      setRequests((previous) => previous ?? []);
    } finally {
      setRefreshing(false);
    }
  };

  const updateRequestStatus = async (status: RequestStatus) => {
  if (!selectedRequest) return;

  try {
    setSavingStatus(true);

    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;

    if (!token) {
      throw new Error("Unable to authenticate your request.");
    }

    const response = await fetch(
      `${process.env.EXPO_PUBLIC_API_URL}/api/assistance/admin/${selectedRequest._id}/status`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Unable to update request status.");
    }

    setRequests((previous) =>
      (previous ?? []).map((request) =>
        request._id === selectedRequest._id
          ? { ...request, status }
          : request
      )
    );

    setSelectedRequest(null);
    setError("");
  } catch (err) {
    setError(
      err instanceof Error
        ? err.message
        : "Unable to update request status."
    );
  } finally {
    setSavingStatus(false);
  }
};

const archiveRequest = (request: AssistanceRequest) => {
  Alert.alert(
    "Archive Request",
    "Are you sure you want to archive this assistance request? It will remain available in the administrative history.",
    [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Archive",
        style: "destructive",
        onPress: async () => {
          try {
            const tokenResult = await authClient.token();
            const token = tokenResult.data?.token;

            if (!token) {
              throw new Error("Unable to authenticate your request.");
            }

            const response = await fetch(
              `${process.env.EXPO_PUBLIC_API_URL}/api/assistance/admin/${request._id}`,
              {
                method: "DELETE",
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            const data = await response.json();

            if (!response.ok) {
              throw new Error(data.message || "Unable to archive request.");
            }

            setRequests((previous) =>
              (previous ?? []).map((item) =>
                item._id === request._id
                  ? { ...item, isDeleted: true }
                  : item
              )
            );

            setSelectedRequest(null);
            setError("");
          } catch (err) {
            setError(
              err instanceof Error
                ? err.message
                : "Unable to archive request."
            );
          }
        },
      },
    ]
  );
};

  useEffect(() => {
    fetchRequests();
  }, []);

  const counts = useMemo(() => {
    const all = requests ?? [];

    return {
      all: all.length,
      active: all.filter((item) => !item.isDeleted).length,
      deleted: all.filter((item) => item.isDeleted).length,
    };
  }, [requests]);

  const filteredRequests = useMemo(() => {
    let result = requests ?? [];

    if (filter === "active") {
      result = result.filter((item) => !item.isDeleted);
    }

    if (filter === "deleted") {
      result = result.filter((item) => item.isDeleted);
    }

    const search = query.trim().toLowerCase();

    if (search) {
      result = result.filter((item) =>
        [
          item.requester?.name,
          item.requester?.email,
          item.type,
          item.location,
          item.description,
          item.organization?.name,
          item.assignedVolunteer?.name,
          item.assignedVolunteerName,
        ]
          .filter(Boolean)
          .some((value) => value!.toLowerCase().includes(search))
      );
    }

    return result;
  }, [requests, filter, query]);

  const totalPages = Math.ceil(
  filteredRequests.length / ITEMS_PER_PAGE
);

const paginatedRequests = useMemo(() => {
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  return filteredRequests.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );
}, [filteredRequests, currentPage]);

useEffect(() => {
  setCurrentPage(1);
}, [filter, query]);

useEffect(() => {
  if (totalPages > 0 && currentPage > totalPages) {
    setCurrentPage(totalPages);
  }
}, [currentPage, totalPages]);

  if (requests === null) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>
          Loading assistance requests...
        </Text>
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

          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Assistance History</Text>
            </View>

            <Pressable
              onPress={fetchRequests}
              disabled={refreshing}
              style={styles.refreshButton}
            >
              {refreshing ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <Ionicons
                  name="refresh-outline"
                  size={21}
                  color={COLORS.primary}
                />
              )}
            </Pressable>
          </View>

          <Text style={styles.subtitle}>
            Monitor every assistance request, review its history,
            and oversee the people and organizations involved.
          </Text>
        </View>

        {/* Overview */}
        <View style={styles.overviewCard}>
          <View>
            <Text style={styles.overviewLabel}>
              TOTAL ASSISTANCE REQUESTS
            </Text>
            <Text style={styles.overviewCount}>{counts.all}</Text>
            <Text style={styles.overviewFooter}>
              All recorded requests
            </Text>
          </View>

          <View style={styles.overviewIcon}>
            <Ionicons
              name="document-text"
              size={29}
              color={COLORS.onPrimary}
            />
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>REQUEST HISTORY</Text>

          <View style={styles.filterList}>
            {[
              { value: "all", label: "All", count: counts.all },
              { value: "active", label: "Active", count: counts.active },
              { value: "deleted", label: "Archived", count: counts.deleted },
            ].map((item) => {
              const active = filter === item.value;

              return (
                <Pressable
                  key={item.value}
                  onPress={() => setFilter(item.value as RequestFilter)}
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
                    {item.label}
                  </Text>

                  <Text
                    style={[
                      styles.filterChipCount,
                      active && styles.filterChipTextActive,
                    ]}
                  >
                    {item.count}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Search */}
        <View style={styles.searchSection}>
          <View style={styles.searchBox}>
            <Ionicons
              name="search-outline"
              size={20}
              color={COLORS.muted}
            />

            <TextInput
              style={styles.searchInput}
              placeholder="Search requests, people, or locations..."
              placeholderTextColor={COLORS.muted}
              value={query}
              onChangeText={setQuery}
              autoCapitalize="none"
            />

            {query.length > 0 && (
              <Pressable onPress={() => setQuery("")}>
                <Ionicons
                  name="close-circle"
                  size={19}
                  color={COLORS.muted}
                />
              </Pressable>
            )}
          </View>
        </View>

        {/* Error */}
        {!!error && (
          <View style={styles.errorBox}>
            <Ionicons
              name="alert-circle-outline"
              size={19}
              color={COLORS.critical}
            />
            <Text style={styles.errorText}>{error}</Text>

            <Pressable onPress={fetchRequests}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        )}

        {/* Request List */}
        <View style={styles.listSection}>
          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>ALL RECORDS</Text>
            <Text style={styles.sectionMeta}>
              {filteredRequests.length}{" "}
              {filteredRequests.length === 1 ? "request" : "requests"}
            </Text>
          </View>

          {filteredRequests.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="document-text-outline"
                  size={30}
                  color={COLORS.muted}
                />
              </View>

              <Text style={styles.emptyTitle}>No requests found</Text>

              <Text style={styles.emptyText}>
                There are no matching assistance requests.
              </Text>
            </View>
          ) : (
            paginatedRequests.map((request) => {
              const status = STATUS_META[request.status];

              return (
                <View key={request._id} style={styles.requestCard}>
                  {/* Card Header */}
                  <View style={styles.cardHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.requestType}>
                        {request.type || "Assistance Request"}
                      </Text>

                      <Text style={styles.requestId}>
                        ID: {request._id}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        {
                          backgroundColor:
                            (request.isDeleted
                              ? COLORS.muted
                              : status?.color || COLORS.muted) + "15",
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.statusDot,
                          {
                            backgroundColor: request.isDeleted
                              ? COLORS.muted
                              : status?.color || COLORS.muted,
                          },
                        ]}
                      />

                      <Text
                        style={[
                          styles.statusText,
                          {
                            color: request.isDeleted
                              ? COLORS.muted
                              : status?.color || COLORS.muted,
                          },
                        ]}
                      >
                        {request.isDeleted
                          ? "Archived"
                          : status?.label || request.status}
                      </Text>
                    </View>
                  </View>

                  {/* Description */}
                  <Text style={styles.description}>
                    {request.description}
                  </Text>

                  {/* Location */}
                  <View style={styles.infoRow}>
                    <Ionicons
                      name="location-outline"
                      size={16}
                      color={COLORS.muted}
                    />
                    <Text style={styles.infoText}>
                      {request.location || "Location not provided"}
                    </Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Ionicons
                      name="people-outline"
                      size={16}
                      color={COLORS.muted}
                    />
                    <Text style={styles.infoText}>
                      {request.peopleCount ?? "—"} people
                    </Text>
                  </View>

                  <View style={styles.cardDivider} />

                  {/* Requester */}
                  <Text style={styles.detailHeading}>REQUESTER</Text>

                  <View style={styles.personRow}>
                    <View style={styles.personIcon}>
                      <Ionicons
                        name="person-outline"
                        size={18}
                        color={COLORS.primary}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.personName}>
                        {request.requester?.name || "Unknown requester"}
                      </Text>
                      <Text style={styles.personContact}>
                        {request.requester?.email || "No email available"}
                      </Text>
                      {!!request.requester?.phone && (
                        <Text style={styles.personContact}>
                          {request.requester.phone}
                        </Text>
                      )}
                    </View>
                  </View>

                  {/* Organization */}
                  <Text style={styles.detailHeading}>
                    ACCEPTING ORGANIZATION
                  </Text>

                  <View style={styles.personRow}>
                    <View style={styles.personIcon}>
                      <Ionicons
                        name="business-outline"
                        size={18}
                        color="#765A83"
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.personName}>
                        {request.organization?.name || "Not assigned"}
                      </Text>
                      <Text style={styles.personContact}>
                        {request.organization?.email || ""}
                      </Text>
                    </View>
                  </View>

                  {/* Volunteer */}
                  <Text style={styles.detailHeading}>
                    ASSIGNED VOLUNTEER
                  </Text>

                  <View style={styles.personRow}>
                    <View style={styles.personIcon}>
                      <Ionicons
                        name="hand-left-outline"
                        size={18}
                        color={COLORS.success}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.personName}>
                        {request.assignedVolunteer?.name ||
                          request.assignedVolunteerName ||
                          "Not assigned"}
                      </Text>
                      <Text style={styles.personContact}>
                        {request.assignedVolunteer?.email || ""}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardDivider} />

                  {/* Dates */}
                  <View style={styles.dateRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.dateLabel}>SUBMITTED</Text>
                      <Text style={styles.dateValue}>
                        {formatDateTime(request.createdAt)}
                      </Text>
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.dateLabel}>VOLUNTEER ASSIGNED</Text>
                      <Text style={styles.dateValue}>
                        {formatDateTime(request.assignedAt)}
                      </Text>
                    </View>
                  </View>
                <Pressable
  style={styles.historyButton}
  onPress={() => setHistoryRequest(request)}
>
  <Ionicons
    name="time-outline"
    size={17}
    color={COLORS.primary}
  />
  <Text style={styles.historyButtonText}>
    View Activity History
  </Text>
</Pressable>
                  {!request.isDeleted && (
  <Pressable
    style={styles.changeStatusButton}
    onPress={() => setSelectedRequest(request)}
  >
    <Ionicons
      name="create-outline"
      size={17}
      color={COLORS.primary}
    />
    <Text style={styles.changeStatusText}>Change Status</Text>
  </Pressable>
)}

{!request.isDeleted && (
  <Pressable
    style={styles.archiveButton}
    onPress={() => archiveRequest(request)}
  >
    <Ionicons
      name="archive-outline"
      size={17}
      color={COLORS.critical}
    />
    <Text style={styles.archiveButtonText}>Archive Request</Text>
  </Pressable>
)}

                  {request.isDeleted && (
                    <View style={styles.archivedNotice}>
                      <Ionicons
                        name="archive-outline"
                        size={16}
                        color={COLORS.muted}
                      />
                      <Text style={styles.archivedText}>
                        This request has been archived.
                      </Text>
                    </View>
                  )}
                </View>
              );
            })
          )}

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
        color={
          currentPage === totalPages ? COLORS.muted : COLORS.primary
        }
      />
    </Pressable>
  </View>
)}
        </View>

        <View style={styles.footer}>
          <Ionicons
            name="information-circle-outline"
            size={17}
            color={COLORS.muted}
          />
          <Text style={styles.footerText}>
            Archived requests remain available in the administrative
            history and are not permanently deleted.
          </Text>
        </View>
            </ScrollView>

      <Modal
        visible={selectedRequest !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!savingStatus) setSelectedRequest(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Update Request Status</Text>
                <Text style={styles.modalSubtitle}>
                  Choose the new status for this request.
                </Text>
              </View>

              <Pressable
                onPress={() => setSelectedRequest(null)}
                disabled={savingStatus}
              >
                <Ionicons
                  name="close-circle-outline"
                  size={25}
                  color={COLORS.muted}
                />
              </Pressable>
            </View>

            {(Object.keys(STATUS_META) as RequestStatus[]).map((status) => {
              const active = selectedRequest?.status === status;
              const meta = STATUS_META[status];

              return (
                <Pressable
                  key={status}
                  disabled={savingStatus || active}
                  onPress={() => updateRequestStatus(status)}
                  style={[
                    styles.statusOption,
                    active && styles.statusOptionActive,
                  ]}
                >
                  <View
                    style={[
                      styles.statusOptionDot,
                      { backgroundColor: meta.color },
                    ]}
                  />

                  <Text style={styles.statusOptionText}>
                    {meta.label}
                  </Text>

                  {active && (
                    <Ionicons
                      name="checkmark-circle"
                      size={19}
                      color={COLORS.success}
                    />
                  )}
                </Pressable>
              );
            })}

            {savingStatus && (
              <View style={styles.savingRow}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={styles.savingText}>Updating status...</Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
      <Modal
  visible={historyRequest !== null}
  transparent
  animationType="slide"
  onRequestClose={() => setHistoryRequest(null)}
>
  <View style={styles.modalOverlay}>
    <View style={styles.historyModalCard}>
      <View style={styles.modalHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.modalTitle}>Activity History</Text>
          <Text style={styles.modalSubtitle}>
            {historyRequest?.type || "Assistance Request"}
          </Text>
        </View>

        <Pressable onPress={() => setHistoryRequest(null)}>
          <Ionicons
            name="close-circle-outline"
            size={25}
            color={COLORS.muted}
          />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {!historyRequest?.statusHistory?.length ? (
          <View style={styles.historyEmpty}>
            <Ionicons
              name="time-outline"
              size={30}
              color={COLORS.muted}
            />
            <Text style={styles.historyEmptyText}>
              No activity history available for this request yet.
            </Text>
          </View>
        ) : (
          [...historyRequest.statusHistory]
            .reverse()
            .map((entry, index) => {
              let actionTitle = "Status updated";
              let actionDescription = "";

              if (entry.action === "created") {
                actionTitle = "Request created";
                actionDescription = "The citizen submitted this request.";
              } else if (entry.action === "volunteer_assigned") {
  actionTitle = "Volunteer assigned";
  actionDescription =
    entry.volunteerName ||
    "A volunteer was assigned to this request.";
} else if (entry.action === "archived") {
  actionTitle = "Request archived";
  actionDescription = "An administrator archived this request.";
} else if (entry.action === "status_changed") {
                actionTitle = "Status changed";
                actionDescription =
                  `${entry.from ? STATUS_META[entry.from]?.label : "—"} → ` +
                  `${STATUS_META[entry.to]?.label || entry.to}`;
              }

              return (
                <View key={`${entry.changedAt}-${index}`} style={styles.historyItem}>
                  <View style={styles.historyTimeline}>
                    <View style={styles.historyDot} />
                    {index !== historyRequest.statusHistory!.length - 1 && (
                      <View style={styles.historyLine} />
                    )}
                  </View>

                  <View style={styles.historyContent}>
                    <Text style={styles.historyActionTitle}>
                      {actionTitle}
                    </Text>

                    {!!actionDescription && (
                      <Text style={styles.historyDescription}>
                        {actionDescription}
                      </Text>
                    )}

                    <Text style={styles.historyActor}>
                      By: {entry.changedByRole}
                    </Text>

                    <Text style={styles.historyActorId}>
                      User ID: {entry.changedBy || "Unavailable"}
                    </Text>

                    <Text style={styles.historyDate}>
                      {formatDateTime(entry.changedAt)}
                    </Text>
                  </View>
                </View>
              );
            })
        )}
      </ScrollView>
    </View>
  </View>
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
    marginTop:20,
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
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 37,
    lineHeight: 45,
    color: COLORS.text,
  },
  subtitle: {
    marginTop: SPACING.xs,
    maxWidth: 340,
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.muted,
  },
  refreshButton: {
    width: 43,
    height: 43,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: SPACING.sm,
  },
  overviewCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.xl,
    minHeight: 145,
    padding: SPACING.lg,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 4,
  },
  overviewLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1.5,
    color: "#D4DCCF",
  },
  overviewCount: {
    marginTop: 5,
    fontFamily: FONTS.heading,
    fontSize: 46,
    color: COLORS.onPrimary,
  },
  overviewFooter: {
    marginTop: 5,
    fontFamily: FONTS.body,
    fontSize: 11,
    color: "#D4DCCF",
  },
  overviewIcon: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.lg,
    backgroundColor: "rgba(241,232,214,0.13)",
    alignItems: "center",
    justifyContent: "center",
  },
  filterSection: {
    marginBottom: SPACING.lg,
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
    paddingHorizontal: 14,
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
  searchSection: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  searchBox: {
    minHeight: 53,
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
    fontSize: 12,
    color: COLORS.text,
  },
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
    gap: 8,
  },
  errorText: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.critical,
  },
  retryText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.primary,
  },
  listSection: {
    paddingHorizontal: SPACING.lg,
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
  requestCard: {
    padding: SPACING.md,
    marginBottom: SPACING.md,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  requestType: {
    fontFamily: FONTS.heading,
    fontSize: 23,
    color: COLORS.text,
  },
  requestId: {
    marginTop: 3,
    fontFamily: FONTS.body,
    fontSize: 9,
    color: COLORS.muted,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    gap: 6,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
  },
  description: {
    marginTop: SPACING.md,
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 19,
    color: COLORS.text,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
  },
  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: SPACING.md,
  },
  detailHeading: {
    marginTop: SPACING.sm,
    marginBottom: SPACING.sm,
    fontFamily: FONTS.semibold,
    fontSize: 9,
    letterSpacing: 1.2,
    color: COLORS.muted,
  },
  personRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  personIcon: {
    width: 37,
    height: 37,
    borderRadius: RADIUS.md,
    backgroundColor: "#EDE8DC",
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.sm,
  },
  personName: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.text,
  },
  personContact: {
    marginTop: 3,
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
  },
  dateRow: {
    flexDirection: "row",
    gap: SPACING.md,
  },
  dateLabel: {
    fontFamily: FONTS.semibold,
    fontSize: 9,
    letterSpacing: 0.8,
    color: COLORS.muted,
  },
  dateValue: {
    marginTop: 6,
    fontFamily: FONTS.medium,
    fontSize: 10,
    lineHeight: 16,
    color: COLORS.text,
  },
  archivedNotice: {
    marginTop: SPACING.md,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: "#F0EEE8",
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  archivedText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.muted,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: SPACING["3xl"],
    paddingHorizontal: SPACING.lg,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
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
  footer: {
    flexDirection: "row",
    alignItems: "flex-start",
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
  changeStatusButton: {
  marginTop: SPACING.md,
  minHeight: 43,
  borderRadius: RADIUS.md,
  borderWidth: 1,
  borderColor: COLORS.border,
  backgroundColor: "#EDE8DC",
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
},
changeStatusText: {
  fontFamily: FONTS.semibold,
  fontSize: 12,
  color: COLORS.primary,
},
modalOverlay: {
  flex: 1,
  backgroundColor: "rgba(0,0,0,0.45)",
  justifyContent: "center",
  padding: SPACING.lg,
},
modalCard: {
  padding: SPACING.lg,
  borderRadius: RADIUS.xl,
  backgroundColor: COLORS.surface,
},
modalHeader: {
  flexDirection: "row",
  alignItems: "flex-start",
  marginBottom: SPACING.lg,
},
modalTitle: {
  fontFamily: FONTS.heading,
  fontSize: 24,
  color: COLORS.text,
},
modalSubtitle: {
  marginTop: 4,
  fontFamily: FONTS.body,
  fontSize: 12,
  color: COLORS.muted,
},
statusOption: {
  minHeight: 48,
  paddingHorizontal: SPACING.md,
  marginBottom: SPACING.sm,
  borderRadius: RADIUS.md,
  borderWidth: 1,
  borderColor: COLORS.border,
  flexDirection: "row",
  alignItems: "center",
  gap: SPACING.md,
},
statusOptionActive: {
  backgroundColor: "#EDE8DC",
  borderColor: COLORS.primary,
},
statusOptionDot: {
  width: 9,
  height: 9,
  borderRadius: 5,
},
statusOptionText: {
  flex: 1,
  fontFamily: FONTS.medium,
  fontSize: 13,
  color: COLORS.text,
},
savingRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  marginTop: SPACING.md,
  gap: SPACING.sm,
},
savingText: {
  fontFamily: FONTS.medium,
  fontSize: 12,
  color: COLORS.muted,
},
archiveButton: {
  marginTop: SPACING.sm,
  minHeight: 43,
  borderRadius: RADIUS.md,
  borderWidth: 1,
  borderColor: "#E8C9C5",
  backgroundColor: "#FEF2F0",
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
},
archiveButtonText: {
  fontFamily: FONTS.semibold,
  fontSize: 12,
  color: COLORS.critical,
},
historyButton: {
  marginTop: SPACING.md,
  minHeight: 43,
  borderRadius: RADIUS.md,
  borderWidth: 1,
  borderColor: COLORS.border,
  backgroundColor: "#EDE8DC",
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
},
historyButtonText: {
  fontFamily: FONTS.semibold,
  fontSize: 12,
  color: COLORS.primary,
},
historyModalCard: {
  maxHeight: "80%",
  padding: SPACING.lg,
  borderRadius: RADIUS.xl,
  backgroundColor: COLORS.surface,
},
historyEmpty: {
  alignItems: "center",
  justifyContent: "center",
  paddingVertical: SPACING.xl,
  gap: SPACING.md,
},
historyEmptyText: {
  fontFamily: FONTS.body,
  fontSize: 12,
  lineHeight: 19,
  color: COLORS.muted,
  textAlign: "center",
},
historyItem: {
  flexDirection: "row",
  minHeight: 90,
},
historyTimeline: {
  width: 24,
  alignItems: "center",
},
historyDot: {
  width: 11,
  height: 11,
  borderRadius: 6,
  backgroundColor: COLORS.accent,
  marginTop: 4,
},
historyLine: {
  flex: 1,
  width: 1,
  backgroundColor: COLORS.border,
  marginTop: 4,
},
historyContent: {
  flex: 1,
  paddingBottom: SPACING.lg,
  paddingLeft: SPACING.sm,
},
historyActionTitle: {
  fontFamily: FONTS.semibold,
  fontSize: 13,
  color: COLORS.text,
},
historyDescription: {
  marginTop: 4,
  fontFamily: FONTS.body,
  fontSize: 12,
  lineHeight: 18,
  color: COLORS.text,
},
historyActor: {
  marginTop: 7,
  fontFamily: FONTS.medium,
  fontSize: 11,
  color: COLORS.primary,
},
historyActorId: {
  marginTop: 3,
  fontFamily: FONTS.body,
  fontSize: 9,
  color: COLORS.muted,
},
historyDate: {
  marginTop: 4,
  fontFamily: FONTS.body,
  fontSize: 10,
  color: COLORS.muted,
},
pagination: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
  marginTop: SPACING.md,
  marginBottom: SPACING.lg,
  paddingVertical: SPACING.sm,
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

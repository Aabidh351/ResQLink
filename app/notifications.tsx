import { useCallback, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { router,useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";

import { authClient } from "../lib/auth-client";
import {
  COLORS,
  FONTS,
  SPACING,
  RADIUS,
} from "../constants/theme";

const API_URL = process.env.EXPO_PUBLIC_API_URL!;

type Notification = {
  _id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  relatedId?: string | null;
  relatedType?: string | null;
  isRead: boolean;
  createdAt: string;
};

export default function NotificationsScreen() {
  const { data: session } = authClient.useSession();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const getToken = async () => {
    const { data } = await authClient.token();
    return data?.token;
  };

  const fetchNotifications = useCallback(async () => {
    try {
      const token = await getToken();

      if (!token) return;

      const response = await fetch(`${API_URL}/api/notifications`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to load notifications.");
      }

      const result = await response.json();

      setNotifications(result.notifications || []);
    } catch (error) {
      console.error("Fetch notifications error:", error);
      Alert.alert("Error", "Unable to load notifications.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
  useCallback(() => {
    fetchNotifications();
  }, [fetchNotifications])
);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchNotifications();
  };

  const handleMarkAsRead = async (notificationId: string) => {
    try {
      const token = await getToken();

      if (!token) {
        Alert.alert("Session expired", "Please sign in again.");
        return false;
      }

      const response = await fetch(
        `${API_URL}/api/notifications/${notificationId}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to mark notification as read.");
      }

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification
        )
      );

      return true;
    } catch (error) {
      console.error("Mark notification as read error:", error);
      Alert.alert("Error", "Unable to update this notification.");
      return false;
    }
  };

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      setMarkingAll(true);

      const token = await getToken();

      if (!token) {
        Alert.alert("Session expired", "Please sign in again.");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/notifications/read-all`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to mark all notifications as read.");
      }

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );
    } catch (error) {
      console.error("Mark all notifications error:", error);
      Alert.alert("Error", "Unable to update notifications.");
    } finally {
      setMarkingAll(false);
    }
  };

  
const getDestination = (notification: Notification) => {
  const role = session?.user.role;
  const type = notification.type;
  const relatedType = notification.relatedType;

  if (
    type === "volunteer_application" ||
    type === "volunteer_application_review"
  ) {
    return role === "administrator"
      ? "/admin-volunteer-applications"
      : "/volunteer-application-status";
  }

  if (
    type === "organization_application" ||
    type === "organization_application_review"
  ) {
    return role === "administrator"
      ? "/admin-organization-applications"
      : "/organization-application-status";
  }

  if (
    type === "shelter_verification" ||
    type === "shelter_verification_result"
  ) {
    return role === "administrator"
      ? "/admin-shelters"
      : "/organization-shelters";
  }

  if (
    relatedType === "accommodationRequest" ||
    type === "accommodation_request" ||
    type === "accommodation_status" ||
    type === "accommodation_completed"
  ) {
    return role === "organization"
      ? "/organization-dashboard"
      : "/my-accommodation-requests";
  }

  if (
    relatedType === "assistanceRequest" ||
    type.includes("assistance") ||
    type === "volunteer_assignment" ||
    type === "assignment_rejected" ||
    type === "task_completed" ||
    type === "volunteer_task_cancelled"
  ) {
    if (role === "administrator") {
      return "/admin-assistance-requests";
    }

    if (role === "organization") {
      return "/organization-dashboard";
    }

    if (role === "volunteer") {
      return "/volunteer-dashboard";
    }

    return "/my-requests";
  }

  if (type === "admin_role_update") {
    return "/home";
  }

  return "/home";
};


  const handleNotificationPress = async (
    notification: Notification
  ) => {
    if (!notification.isRead) {
      const success = await handleMarkAsRead(notification._id);

      if (!success) return;
    }

    router.push(getDestination(notification) as never);
  };

  const formatDate = (date: string) => {
    const notificationDate = new Date(date);

    if (Number.isNaN(notificationDate.getTime())) {
      return "";
    }

    return notificationDate.toLocaleString("en-BD", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getNotificationIcon = (type: string) => {
    if (type.includes("accommodation")) {
      return "home-outline";
    }

    if (type.includes("volunteer") || type.includes("assignment")) {
      return "hand-left-outline";
    }

    if (type.includes("shelter")) {
      return "business-outline";
    }

    if (type.includes("application")) {
      return "document-text-outline";
    }

    if (type.includes("role")) {
      return "person-outline";
    }

    if (type.includes("task")) {
      return "checkmark-circle-outline";
    }
    if (type.includes("assistance")) {
  return "heart-outline";
}
    return "notifications-outline";
  };

  const renderNotification = ({
    item,
  }: {
    item: Notification;
  }) => (
    <Pressable
      onPress={() => handleNotificationPress(item)}
      style={({ pressed }) => [
        styles.notificationCard,
        !item.isRead && styles.unreadCard,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.notificationIcon}>
        <Ionicons
          name={getNotificationIcon(item.type) as never}
          size={23}
          color={COLORS.primary}
        />
      </View>

      <View style={styles.notificationContent}>
        <View style={styles.notificationHeading}>
          <Text style={styles.notificationTitle}>
            {item.title}
          </Text>

          {!item.isRead && <View style={styles.unreadDot} />}
        </View>

        <Text style={styles.notificationMessage}>
          {item.message}
        </Text>

        <Text style={styles.notificationDate}>
          {formatDate(item.createdAt)}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={19}
        color={COLORS.muted}
      />
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={COLORS.primary}
          />
        </Pressable>

        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>
            Notifications
          </Text>

          <Text style={styles.headerSubtitle}>
            Stay updated with your ResQLink activity.
          </Text>
        </View>
      </View>

      <View style={styles.summarySection}>
        <View>
          <Text style={styles.summaryTitle}>
            Your updates
          </Text>

          <Text style={styles.summarySubtitle}>
            {unreadCount === 0
              ? "You're all caught up."
              : `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}`}
          </Text>
        </View>

        <Pressable
          onPress={handleMarkAllAsRead}
          disabled={unreadCount === 0 || markingAll}
          style={[
            styles.markAllButton,
            unreadCount === 0 && styles.disabledButton,
          ]}
        >
          {markingAll ? (
            <ActivityIndicator
              size="small"
              color={COLORS.primary}
            />
          ) : (
            <Text style={styles.markAllText}>
              Mark all as read
            </Text>
          )}
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator
            size="large"
            color={COLORS.primary}
          />

          <Text style={styles.loadingText}>
            Loading notifications...
          </Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item._id}
          renderItem={renderNotification}
          contentContainerStyle={[
            styles.listContent,
            notifications.length === 0 && styles.emptyListContent,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIcon}>
                <Ionicons
                  name="notifications-off-outline"
                  size={38}
                  color={COLORS.muted}
                />
              </View>

              <Text style={styles.emptyTitle}>
                No notifications yet
              </Text>

              <Text style={styles.emptyDescription}>
                Updates about your requests and activities
                will appear here.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },

  backButton: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.md,
  },

  headerContent: {
    flex: 1,
  },

  headerTitle: {
    fontFamily: FONTS.heading,
    fontSize: 27,
    color: COLORS.primary,
  },

  headerSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },

  summarySection: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.lg,
  },

  summaryTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 17,
    color: COLORS.text,
  },

  summarySubtitle: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 3,
  },

  markAllButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: "#E8EFED",
  },

  markAllText: {
    fontFamily: FONTS.semibold,
    fontSize: 11,
    color: COLORS.primary,
  },

  disabledButton: {
    opacity: 0.45,
  },

  listContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  notificationCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },

  unreadCard: {
    backgroundColor: "#EEF3F0",
    borderColor: COLORS.accent,
  },

  cardPressed: {
    opacity: 0.8,
  },

  notificationIcon: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: "#E8EFED",
    justifyContent: "center",
    alignItems: "center",
    marginRight: SPACING.md,
  },

  notificationContent: {
    flex: 1,
  },

  notificationHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  notificationTitle: {
    flex: 1,
    fontFamily: FONTS.semibold,
    fontSize: 14,
    color: COLORS.text,
  },

  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.critical,
    marginLeft: SPACING.sm,
  },

  notificationMessage: {
    fontFamily: FONTS.body,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.muted,
    marginTop: 5,
  },

  notificationDate: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    marginTop: SPACING.sm,
  },

  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  loadingText: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: SPACING.md,
  },

  emptyListContent: {
    flexGrow: 1,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: SPACING.xl,
  },

  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: RADIUS.full,
    backgroundColor: "#E8EFED",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: SPACING.md,
  },

  emptyTitle: {
    fontFamily: FONTS.heading,
    fontSize: 25,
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
});

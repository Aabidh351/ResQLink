<<<<<<< HEAD
<<<<<<< HEAD
=======

>>>>>>> bcf9b7f0cfc19ebdc986de2d8dd907b8d57c08c7
import { useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { File } from "expo-file-system";
import { fetch } from "expo/fetch";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

export default function ProfileScreen() {
  const { data: session } = authClient.useSession();
  //testing purpose
<<<<<<< HEAD
 //just to test
=======

>>>>>>> bcf9b7f0cfc19ebdc986de2d8dd907b8d57c08c7
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const user = session?.user;

  const displayName = user?.name || "Not available";
  const email = user?.email || "Not available";
  const phone = user?.phone || "Not provided";
  const firstName = displayName.split(" ")[0];

  const roleLabels: Record<string, string> = {
    citizen: "Citizen / Requester",
    organization: "Relief Organization",
    volunteer: "Volunteer",
    administrator: "Administrator",
  };

  const role = user?.role || "citizen";

  const handleChangePhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) return;

      const image = result.assets[0];

      if (image.fileSize && image.fileSize > 5 * 1024 * 1024) {
        Alert.alert("Image too large", "Please select an image smaller than 5 MB.");
        return;
      }

      setUploadingImage(true);

      const { data: tokenData, error: tokenError } =
        await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Unable to authenticate image upload.");
      }

      const formData = new FormData();
      const imageFile = new File(image.uri);

      formData.append("image", imageFile);

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/profile/upload-image`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
          },
          body: formData,
        }
      );

      const uploadResult = await response.json();

      if (!response.ok) {
        throw new Error(
          uploadResult.message || "Image upload failed."
        );
      }

      const { error: updateError } = await authClient.updateUser({
        image: uploadResult.imageUrl,
      });

      if (updateError) {
        throw new Error(updateError.message);
      }

      Alert.alert("Success", "Your profile picture has been updated.");
    } catch (error) {
      Alert.alert(
        "Upload failed",
        error instanceof Error
          ? error.message
          : "Unable to update your profile picture."
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSignOut = async () => {
    try {
      setLoading(true);

      const { error } = await authClient.signOut();

      if (error) {
        Alert.alert("Logout failed", error.message);
        return;
      }

      router.replace("/");
    } catch {
      Alert.alert("Error", "Unable to sign out. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
            <Text style={styles.heading}>My Profile</Text>
          </View>

          <Pressable
            style={styles.brandMark}
            onPress={() => router.push("/home")}
          >
            <Text style={styles.brandMarkText}>
              {firstName.charAt(0).toUpperCase()}
            </Text>
          </Pressable>
        </View>

        {/* PROFILE HEADER */}
        <View style={styles.profileCard}>
          <Pressable
            onPress={handleChangePhoto}
            disabled={uploadingImage}
            style={styles.avatarWrapper}
          >
            <View style={styles.avatar}>
              {user?.image ? (
                <Image
                  source={{ uri: user.image }}
                  style={styles.profileImage}
                />
              ) : (
                <Text style={styles.avatarText}>
                  {displayName.charAt(0).toUpperCase()}
                </Text>
              )}
            </View>

            <View style={styles.cameraButton}>
              <Text style={styles.cameraIcon}>✎</Text>
            </View>
          </Pressable>

          <Text style={styles.name}>{displayName}</Text>

          <View style={styles.roleBadge}>
            <View style={styles.roleDot} />
            <Text style={styles.roleText}>
              {roleLabels[role] || role}
            </Text>
          </View>

          <Pressable
            onPress={handleChangePhoto}
            disabled={uploadingImage}
            style={styles.photoLink}
          >
            <Text style={styles.photoLinkText}>
              {uploadingImage ? "Uploading picture..." : "Change profile picture"}
            </Text>
          </Pressable>
        </View>

        {/* PERSONAL INFORMATION */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Personal Information
            </Text>
            <Text style={styles.sectionSubtitle}>
              Your account details
            </Text>
          </View>

          <Pressable
            onPress={() => router.push("/edit-profile")}
            style={styles.editLink}
          >
            <Text style={styles.editLinkText}>Edit</Text>
          </Pressable>
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Text style={styles.iconText}>◉</Text>
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.label}>Full Name</Text>
              <Text style={styles.value}>{displayName}</Text>
            </View>
          </View>

          <View style={styles.separator} />

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Text style={styles.iconText}>✉</Text>
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.label}>Email Address</Text>
              <Text style={styles.value}>{email}</Text>
            </View>
          </View>

          <View style={styles.separator} />

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Text style={styles.iconText}>☎</Text>
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.label}>Phone Number</Text>
              <Text style={styles.value}>{phone}</Text>
            </View>
          </View>
        </View>

        {/* ACCOUNT SETTINGS */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Account Settings
            </Text>
            <Text style={styles.sectionSubtitle}>
              Manage your account
            </Text>
          </View>
        </View>

        <View style={styles.settingsCard}>
          <Pressable
            onPress={() => router.push("/edit-profile")}
            style={styles.settingRow}
          >
            <View style={styles.settingIcon}>
              <Text style={styles.settingIconText}>✎</Text>
            </View>

            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Edit Profile</Text>
              <Text style={styles.settingDescription}>
                Update your personal information
              </Text>
            </View>

            <Text style={styles.settingArrow}>›</Text>
          </Pressable>

          <View style={styles.separator} />

          <Pressable
            onPress={() =>
              Alert.alert(
                "About ResQLink",
                "ResQLink connects people in need with volunteers and relief organizations.\n\nConnecting People, Resources & Support."
              )
            }
            style={styles.settingRow}
          >
            <View style={styles.settingIcon}>
              <Text style={styles.settingIconText}>ⓘ</Text>
            </View>

            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>About ResQLink</Text>
              <Text style={styles.settingDescription}>
                Learn about our platform
              </Text>
            </View>

            <Text style={styles.settingArrow}>›</Text>
          </Pressable>
        </View>

        {/* BRANDING */}
        <View style={styles.brandCard}>
          <Text style={styles.brandTitle}>
            Connecting People,
            {"\n"}Resources & Support.
          </Text>

          <Text style={styles.brandDescription}>
            Together, we can make a difference.
          </Text>

          <Text style={styles.brandFooter}>
            RESQLINK
          </Text>
        </View>

        <Button
          title="Sign Out"
          variant="destructive"
          onPress={handleSignOut}
          loading={loading}
          style={styles.logoutButton}
        />

        <Text style={styles.footerText}>
          ResQLink • Community Support Platform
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

  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.lg,
  },

  eyebrow: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1.6,
    color: COLORS.accent,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 36,
    color: COLORS.primary,
    marginTop: 2,
  },

  brandMark: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  brandMarkText: {
    fontFamily: FONTS.heading,
    fontSize: 27,
    color: COLORS.onPrimary,
  },

  profileCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: "center",
    marginBottom: SPACING.xl,
    shadowColor: "#173B43",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.17,
    shadowRadius: 14,
    elevation: 5,
  },

  avatarWrapper: {
    position: "relative",
    marginBottom: SPACING.md,
  },

  avatar: {
    width: 112,
    height: 112,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.onPrimary,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "#D8BC79",
  },

  profileImage: {
    width: "100%",
    height: "100%",
  },

  avatarText: {
    fontFamily: FONTS.heading,
    fontSize: 46,
    color: COLORS.primary,
  },

  cameraButton: {
    position: "absolute",
    right: 0,
    bottom: 3,
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.accent,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  cameraIcon: {
    fontSize: 17,
    color: COLORS.white,
  },

  name: {
    fontFamily: FONTS.heading,
    fontSize: 29,
    color: COLORS.onPrimary,
    textAlign: "center",
  },

  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.13)",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    marginTop: SPACING.sm,
  },

  roleDot: {
    width: 7,
    height: 7,
    borderRadius: RADIUS.full,
    backgroundColor: "#D8BC79",
    marginRight: SPACING.sm,
  },

  roleText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.onPrimary,
  },

  photoLink: {
    marginTop: SPACING.md,
    padding: SPACING.xs,
  },

  photoLinkText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: "#D8BC79",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.md,
  },

  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 24,
    color: COLORS.primary,
  },

  sectionSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },

  editLink: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: "#EAE5D7",
  },

  editLinkText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.primary,
  },

  detailsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
    shadowColor: "#244D55",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.md,
  },

  detailIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: "#EAE5D7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },

  iconText: {
    fontSize: 19,
    color: COLORS.primary,
  },

  detailContent: {
    flex: 1,
  },

  label: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.muted,
    marginBottom: 4,
  },

  value: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.text,
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  settingsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
  },

  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.md,
  },

  settingIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: "#EAE5D7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },

  settingIconText: {
    fontSize: 19,
    color: COLORS.primary,
  },

  settingContent: {
    flex: 1,
  },

  settingTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.text,
  },

  settingDescription: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 3,
  },

  settingArrow: {
    fontSize: 27,
    color: COLORS.muted,
    marginLeft: SPACING.sm,
  },

  brandCard: {
    backgroundColor: "#EAE5D7",
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  brandTitle: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    lineHeight: 30,
    color: COLORS.primary,
  },

  brandDescription: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: SPACING.sm,
  },

  brandFooter: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 2,
    color: COLORS.accent,
    marginTop: SPACING.lg,
  },

  logoutButton: {
    marginTop: SPACING.sm,
  },

  footerText: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: SPACING.lg,
  },
});
<<<<<<< HEAD
=======
>>>>>>> upstream/main

import { useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from "expo-image-picker";
import { File } from "expo-file-system";
import { fetch } from "expo/fetch";

import { authClient } from "../lib/auth-client";
import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

export default function ProfileScreen() {
  const { data: session } = authClient.useSession();

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const user = session?.user;

<<<<<<< HEAD
  const displayName = user?.name ?? "Not available";
  const email = user?.email ?? "Not available";
  const phone = user?.phone ?? "Not provided";
=======
  const displayName = user?.name || "Not available";
  const email = user?.email || "Not available";
  const phone = user?.phone || "Not provided";
  const firstName = displayName.split(" ")[0];
>>>>>>> upstream/main

  const roleLabels: Record<string, string> = {
    citizen: "Citizen / Requester",
    organization: "Relief Organization",
    volunteer: "Volunteer",
    administrator: "Administrator",
  };

<<<<<<< HEAD
  const role = user?.role ?? "citizen";
=======
  const role = user?.role || "citizen";

  const handleChangePhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) return;

      const image = result.assets[0];

      if (image.fileSize && image.fileSize > 5 * 1024 * 1024) {
        Alert.alert("Image too large", "Please select an image smaller than 5 MB.");
        return;
      }

      setUploadingImage(true);

      const { data: tokenData, error: tokenError } =
        await authClient.token();

      if (tokenError || !tokenData?.token) {
        throw new Error("Unable to authenticate image upload.");
      }

      const formData = new FormData();
      const imageFile = new File(image.uri);

      formData.append("image", imageFile);

      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/profile/upload-image`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${tokenData.token}`,
          },
          body: formData,
        }
      );

      const uploadResult = await response.json();

      if (!response.ok) {
        throw new Error(
          uploadResult.message || "Image upload failed."
        );
      }

      const { error: updateError } = await authClient.updateUser({
        image: uploadResult.imageUrl,
      });

      if (updateError) {
        throw new Error(updateError.message);
      }

      Alert.alert("Success", "Your profile picture has been updated.");
    } catch (error) {
      Alert.alert(
        "Upload failed",
        error instanceof Error
          ? error.message
          : "Unable to update your profile picture."
      );
    } finally {
      setUploadingImage(false);
    }
  };
>>>>>>> upstream/main

  const handleSignOut = async () => {
    try {
      setLoading(true);

      const { error } = await authClient.signOut();

      if (error) {
        Alert.alert("Logout failed", error.message);
        return;
      }

      router.replace("/");
    } catch {
      Alert.alert("Error", "Unable to sign out. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
            <Text style={styles.heading}>My Profile</Text>
          </View>

          <Pressable
            style={styles.brandMark}
            onPress={() => router.push("/home")}
          >
            <Text style={styles.brandMarkText}>
              {firstName.charAt(0).toUpperCase()}
            </Text>
          </Pressable>
        </View>

        {/* PROFILE HEADER */}
        <View style={styles.profileCard}>
          <Pressable
            onPress={handleChangePhoto}
            disabled={uploadingImage}
            style={styles.avatarWrapper}
          >
            <View style={styles.avatar}>
              {user?.image ? (
                <Image
                  source={{ uri: user.image }}
                  style={styles.profileImage}
                />
              ) : (
                <Text style={styles.avatarText}>
                  {displayName.charAt(0).toUpperCase()}
                </Text>
              )}
            </View>

            <View style={styles.cameraButton}>
              <Text style={styles.cameraIcon}>✎</Text>
            </View>
          </Pressable>

          <Text style={styles.name}>{displayName}</Text>

<<<<<<< HEAD
          <Text style={styles.role}>
            {roleLabels[role] ?? role}
          </Text>
=======
          <View style={styles.roleBadge}>
            <View style={styles.roleDot} />
            <Text style={styles.roleText}>
              {roleLabels[role] || role}
            </Text>
          </View>

          <Pressable
            onPress={handleChangePhoto}
            disabled={uploadingImage}
            style={styles.photoLink}
          >
            <Text style={styles.photoLinkText}>
              {uploadingImage ? "Uploading picture..." : "Change profile picture"}
            </Text>
          </Pressable>
        </View>

        {/* PERSONAL INFORMATION */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Personal Information
            </Text>
            <Text style={styles.sectionSubtitle}>
              Your account details
            </Text>
          </View>

          <Pressable
            onPress={() => router.push("/edit-profile")}
            style={styles.editLink}
          >
            <Text style={styles.editLinkText}>Edit</Text>
          </Pressable>
>>>>>>> upstream/main
        </View>

        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Text style={styles.iconText}>◉</Text>
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.label}>Full Name</Text>
              <Text style={styles.value}>{displayName}</Text>
            </View>
          </View>

          <View style={styles.separator} />

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Text style={styles.iconText}>✉</Text>
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.label}>Email Address</Text>
              <Text style={styles.value}>{email}</Text>
            </View>
          </View>

          <View style={styles.separator} />

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Text style={styles.iconText}>☎</Text>
            </View>

            <View style={styles.detailContent}>
              <Text style={styles.label}>Phone Number</Text>
              <Text style={styles.value}>{phone}</Text>
            </View>
          </View>
        </View>

<<<<<<< HEAD
          <View style={styles.separator} />

          <View style={styles.detailItem}>
            <Text style={styles.label}>Account Role</Text>
            <Text style={styles.value}>
              {roleLabels[role] ?? role}
=======
        {/* ACCOUNT SETTINGS */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Account Settings
            </Text>
            <Text style={styles.sectionSubtitle}>
              Manage your account
>>>>>>> upstream/main
            </Text>
          </View>
        </View>

        <View style={styles.settingsCard}>
          <Pressable
            onPress={() => router.push("/edit-profile")}
            style={styles.settingRow}
          >
            <View style={styles.settingIcon}>
              <Text style={styles.settingIconText}>✎</Text>
            </View>

            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Edit Profile</Text>
              <Text style={styles.settingDescription}>
                Update your personal information
              </Text>
            </View>

            <Text style={styles.settingArrow}>›</Text>
          </Pressable>

          <View style={styles.separator} />

          <Pressable
            onPress={() =>
              Alert.alert(
                "About ResQLink",
                "ResQLink connects people in need with volunteers and relief organizations.\n\nConnecting People, Resources & Support."
              )
            }
            style={styles.settingRow}
          >
            <View style={styles.settingIcon}>
              <Text style={styles.settingIconText}>ⓘ</Text>
            </View>

            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>About ResQLink</Text>
              <Text style={styles.settingDescription}>
                Learn about our platform
              </Text>
            </View>

            <Text style={styles.settingArrow}>›</Text>
          </Pressable>
        </View>

        {/* BRANDING */}
        <View style={styles.brandCard}>
          <Text style={styles.brandTitle}>
            Connecting People,
            {"\n"}Resources & Support.
          </Text>

          <Text style={styles.brandDescription}>
            Together, we can make a difference.
          </Text>

          <Text style={styles.brandFooter}>
            RESQLINK
          </Text>
        </View>

        <Button
          title="Sign Out"
          variant="destructive"
          onPress={handleSignOut}
          loading={loading}
          style={styles.logoutButton}
        />

        <Text style={styles.footerText}>
          ResQLink • Community Support Platform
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

  scrollContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.lg,
  },

  eyebrow: {
    fontFamily: FONTS.semibold,
    fontSize: 10,
    letterSpacing: 1.6,
    color: COLORS.accent,
  },

  heading: {
    fontFamily: FONTS.heading,
    fontSize: 36,
    color: COLORS.primary,
    marginTop: 2,
  },

  brandMark: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  brandMarkText: {
    fontFamily: FONTS.heading,
    fontSize: 27,
    color: COLORS.onPrimary,
  },

  profileCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: "center",
    marginBottom: SPACING.xl,
    shadowColor: "#173B43",
    shadowOffset: { width: 0, height: 7 },
    shadowOpacity: 0.17,
    shadowRadius: 14,
    elevation: 5,
  },

  avatarWrapper: {
    position: "relative",
    marginBottom: SPACING.md,
  },

  avatar: {
    width: 112,
    height: 112,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.onPrimary,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 3,
    borderColor: "#D8BC79",
  },

  profileImage: {
    width: "100%",
    height: "100%",
  },

  avatarText: {
    fontFamily: FONTS.heading,
    fontSize: 46,
    color: COLORS.primary,
  },

  cameraButton: {
    position: "absolute",
    right: 0,
    bottom: 3,
    width: 34,
    height: 34,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.accent,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
  },

  cameraIcon: {
    fontSize: 17,
    color: COLORS.white,
  },

  name: {
    fontFamily: FONTS.heading,
    fontSize: 29,
    color: COLORS.onPrimary,
    textAlign: "center",
  },

  roleBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.13)",
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    marginTop: SPACING.sm,
  },

  roleDot: {
    width: 7,
    height: 7,
    borderRadius: RADIUS.full,
    backgroundColor: "#D8BC79",
    marginRight: SPACING.sm,
  },

  roleText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.onPrimary,
  },

  photoLink: {
    marginTop: SPACING.md,
    padding: SPACING.xs,
  },

  photoLinkText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: "#D8BC79",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.md,
  },

  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 24,
    color: COLORS.primary,
  },

  sectionSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 2,
  },

  editLink: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    backgroundColor: "#EAE5D7",
  },

  editLinkText: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.primary,
  },

  detailsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
    shadowColor: "#244D55",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.md,
  },

  detailIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: "#EAE5D7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },

  iconText: {
    fontSize: 19,
    color: COLORS.primary,
  },

  detailContent: {
    flex: 1,
  },

  label: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.muted,
    marginBottom: 4,
  },

  value: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.text,
  },

  separator: {
    height: 1,
    backgroundColor: COLORS.border,
  },

  settingsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.xl,
  },
<<<<<<< HEAD
});
=======
>>>>>>> bcf9b7f0cfc19ebdc986de2d8dd907b8d57c08c7
=======

  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: SPACING.md,
  },

  settingIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: "#EAE5D7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: SPACING.md,
  },

  settingIconText: {
    fontSize: 19,
    color: COLORS.primary,
  },

  settingContent: {
    flex: 1,
  },

  settingTitle: {
    fontFamily: FONTS.semibold,
    fontSize: 13,
    color: COLORS.text,
  },

  settingDescription: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 3,
  },

  settingArrow: {
    fontSize: 27,
    color: COLORS.muted,
    marginLeft: SPACING.sm,
  },

  brandCard: {
    backgroundColor: "#EAE5D7",
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  brandTitle: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    lineHeight: 30,
    color: COLORS.primary,
  },

  brandDescription: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.muted,
    marginTop: SPACING.sm,
  },

  brandFooter: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 2,
    color: COLORS.accent,
    marginTop: SPACING.lg,
  },

  logoutButton: {
    marginTop: SPACING.sm,
  },

  footerText: {
    fontFamily: FONTS.body,
    fontSize: 10,
    color: COLORS.muted,
    textAlign: "center",
    marginTop: SPACING.lg,
  },
});
>>>>>>> upstream/main

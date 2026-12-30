
import { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TextInput,
  Pressable,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker, MapPressEvent } from "react-native-maps";
import { router, useLocalSearchParams } from "expo-router";
import * as Location from "expo-location";
import { Ionicons } from "@expo/vector-icons";

import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

export default function SelectShelterLocationScreen() {
  const {
  name = "",
  address = "",
  totalCapacity = "",
  purpose = "shelter",
  type = "",
  description = "",
  peopleCount = "1",
} = useLocalSearchParams<{
  name?: string;
  address?: string;
  totalCapacity?: string;
  purpose?: string;
  type?: string;
  description?: string;
  peopleCount?: string;
}>();
  const mapRef = useRef<MapView>(null);

  const [coordinate, setCoordinate] = useState({
    latitude: 22.3569,
    longitude: 91.7832,
  });

  const [search, setSearch] = useState("");
  const [searching, setSearching] = useState(false);

  const handleMapPress = (event: MapPressEvent) => {
    setCoordinate(event.nativeEvent.coordinate);
  };

  
const handleSearch = async () => {
  if (!search.trim()) {
    Alert.alert("Search location", "Please enter a place or address.");
    return;
  }

  Keyboard.dismiss();
  setSearching(true);

  try {
    const permission = await Location.requestForegroundPermissionsAsync();

    if (permission.status !== "granted") {
      Alert.alert(
        "Location permission required",
        "Please allow location access to search for places."
      );
      return;
    }

    const results = await Location.geocodeAsync(search.trim());

    if (!results.length) {
      Alert.alert(
        "Location not found",
        "Try a more specific address or place name."
      );
      return;
    }

    const result = results[0];

    const newCoordinate = {
      latitude: result.latitude,
      longitude: result.longitude,
    };

    setCoordinate(newCoordinate);

    mapRef.current?.animateToRegion(
      {
        ...newCoordinate,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      700
    );
  } catch (error) {
    console.error("Location search error:", error);

    Alert.alert(
      "Search failed",
      error instanceof Error ? error.message : "Unable to search this location."
    );
  } finally {
    setSearching(false);
  }
};

const returnToForm = (selectedAddress: string) => {
  const params = {
    address: selectedAddress,
    latitude: String(coordinate.latitude),
    longitude: String(coordinate.longitude),
  };

  if (purpose === "assistance") {
    router.navigate({
      pathname: "/request-assistance",
      params: {
        ...params,
        type,
        description,
        peopleCount,
      },
    });
    return;
  }

  router.navigate({
    pathname: "/add-shelter",
    params: {
      name,
      address: selectedAddress,
      totalCapacity,
      latitude: params.latitude,
      longitude: params.longitude,
    },
  });
};

  const handleConfirm = async () => {
  try {
    const addresses = await Location.reverseGeocodeAsync(coordinate);
    const place = addresses[0];

    const addressFromMap = place
      ? [
          place.name,
          place.street,
          place.subregion,
          place.city,
          place.region,
          place.postalCode,
        ]
          .filter(Boolean)
          .filter((value, index, array) => array.indexOf(value) === index)
          .join(", ")
      : "";

    returnToForm(address || addressFromMap);
  } catch {
    Alert.alert(
      "Location selected",
      "Coordinates selected, but we couldn't retrieve the address. You can enter it manually."
    );

    returnToForm(address);
  }
};

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>Choose Location</Text>
        <Text style={styles.description}>
          Search for a place or tap anywhere on the map to mark your shelter.
        </Text>

        <View style={styles.searchContainer}>
          <Ionicons
            name="search-outline"
            size={20}
            color={COLORS.muted}
          />

          <TextInput
            style={styles.searchInput}
            placeholder="Search area, road or place..."
            placeholderTextColor={COLORS.muted}
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />

          <Pressable
            style={styles.searchButton}
            onPress={handleSearch}
            disabled={searching}
          >
            {searching ? (
              <ActivityIndicator color={COLORS.onPrimary} size="small" />
            ) : (
              <Ionicons
                name="arrow-forward"
                size={20}
                color={COLORS.onPrimary}
              />
            )}
          </Pressable>
        </View>
      </View>

      
<MapView
  ref={mapRef}
  style={styles.map}
  initialRegion={{
    ...coordinate,
    latitudeDelta: 0.04,
    longitudeDelta: 0.04,
  }}
  onPress={handleMapPress}
>
  <Marker coordinate={coordinate} />
</MapView>


      <View style={styles.footer}>
        <Text style={styles.locationTitle}>
  ✓ Location selected
</Text>
        <Text style={styles.label}>Selected Coordinates</Text>
        <Text style={styles.coordinates}>
          {coordinate.latitude.toFixed(6)},{" "}
          {coordinate.longitude.toFixed(6)}
        </Text>

        <Button
          title="Confirm Location"
          onPress={handleConfirm}
          style={styles.button}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: SPACING.md,
  },
  heading: {
    fontFamily: FONTS.heading,
    fontSize: 30,
    color: COLORS.primary,
  },
  description: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    paddingLeft: SPACING.md,
    marginTop: SPACING.md,
    height: 52,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.text,
    paddingHorizontal: SPACING.sm,
  },
  searchButton: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 4,
  },
  map: {
    flex: 1,
  },
  footer: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  label: {
    fontFamily: FONTS.semibold,
    fontSize: 12,
    color: COLORS.text,
  },
  coordinates: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.muted,
    marginTop: SPACING.xs,
  },
  button: {
    marginTop: SPACING.md,
  },
  locationTitle: {
  fontFamily: FONTS.semibold,
  fontSize: 13,
  color: COLORS.success,
  marginBottom: SPACING.xs,
},
});
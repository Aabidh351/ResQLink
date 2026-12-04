import { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MapView, { Marker, MapPressEvent } from "react-native-maps";
import { router } from "expo-router";
import * as Location from "expo-location";

import { COLORS, FONTS, SPACING, RADIUS } from "../constants/theme";
import Button from "../components/ui/Button";

export default function SelectShelterLocationScreen() {
  const [coordinate, setCoordinate] = useState({
    latitude: 22.3569,
    longitude: 91.7832,
  });

  const handleMapPress = (event: MapPressEvent) => {
    setCoordinate(event.nativeEvent.coordinate);
  };

  const handleConfirm = async () => {
    try {
      const addresses = await Location.reverseGeocodeAsync(coordinate);
      const place = addresses[0];

      const address = place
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

      router.navigate({
        pathname: "/add-shelter",
        params: {
          latitude: String(coordinate.latitude),
          longitude: String(coordinate.longitude),
          address,
        },
      });
    } catch {
      Alert.alert(
        "Location selected",
        "Coordinates selected, but we couldn't retrieve the address. You can enter it manually."
      );

      router.navigate({
        pathname: "/add-shelter",
        params: {
          latitude: String(coordinate.latitude),
          longitude: String(coordinate.longitude),
        },
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.heading}>Choose Location</Text>
        <Text style={styles.description}>
          Tap anywhere on the map to mark your shelter's location.
        </Text>
      </View>

      <MapView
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
});
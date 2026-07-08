import * as ImagePicker from "expo-image-picker";
import { Alert, Linking } from "react-native";

const pickerOptions: ImagePicker.ImagePickerOptions = {
  allowsEditing: true,
  aspect: [4, 5],
  mediaTypes: ["images"],
  quality: 0.85
};

function showOpenSettingsAlert() {
  Alert.alert(
    "Photo access required",
    "Allow Révéle to access your photos in Settings so you can add profile images.",
    [
      { style: "cancel", text: "Cancel" },
      { text: "Open Settings", onPress: () => void Linking.openSettings() }
    ]
  );
}

async function ensureMediaLibraryAccess() {
  const current = await ImagePicker.getMediaLibraryPermissionsAsync();

  if (current.granted) {
    return true;
  }

  if (!current.canAskAgain) {
    showOpenSettingsAlert();
    return false;
  }

  const requested = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (requested.granted) {
    return true;
  }

  if (!requested.canAskAgain) {
    showOpenSettingsAlert();
    return false;
  }

  // Expo Go / modern OS photo pickers can still open without full library access.
  return true;
}

export async function pickProfileImage() {
  const canOpenPicker = await ensureMediaLibraryAccess();

  if (!canOpenPicker) {
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync(pickerOptions);

  if (result.canceled || !result.assets[0]?.uri) {
    return null;
  }

  return result.assets[0].uri;
}

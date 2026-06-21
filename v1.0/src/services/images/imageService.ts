import * as ImagePicker from "expo-image-picker";
import { ImageAsset } from "../../types/coffee";
import { makeId } from "../../utils/ids";

export async function pickImageAsset(tags: string[] = ["导入"]): Promise<ImageAsset | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return null;

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: false,
    quality: 0.9
  });

  if (result.canceled || !result.assets[0]) return null;

  const now = new Date().toISOString();
  return {
    id: makeId("img"),
    source: { uri: result.assets[0].uri },
    title: "本地图片",
    tags,
    kind: "coffee",
    createdAt: now,
    updatedAt: now
  };
}

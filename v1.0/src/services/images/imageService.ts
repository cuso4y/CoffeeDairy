import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";
import { ImageAsset, ImageKind } from "../../types/coffee";
import { makeId } from "../../utils/ids";

export async function pickImageAsset(tags: string[] = ["导入"], kind: ImageKind = "coffee"): Promise<ImageAsset | null> {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert("无法访问相册", "请在系统设置中允许访问相册后再添加图片。");
      return null;
    }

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
      kind,
      createdAt: now,
      updatedAt: now
    };
  } catch (error) {
    console.error("Failed to pick image", error);
    Alert.alert("图片添加失败", "请稍后再试。");
    return null;
  }
}

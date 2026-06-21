import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { AppState } from "../types";

const IMAGE_ROOT = `${FileSystem.documentDirectory}CoffeeDairy/images/originals/`;

export function getStoredImageUri(fileName?: string) {
  if (!fileName) {
    return undefined;
  }
  return `${IMAGE_ROOT}${fileName}`;
}

async function ensureRoot() {
  const info = await FileSystem.getInfoAsync(IMAGE_ROOT);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(IMAGE_ROOT, { intermediates: true });
  }
}

export async function pickAndStoreImage() {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error("未授予相册权限");
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    allowsEditing: false,
    quality: 0.9,
    mediaTypes: ImagePicker.MediaTypeOptions.Images
  });

  if (result.canceled || !result.assets[0]) {
    return undefined;
  }

  await ensureRoot();
  const asset = result.assets[0];
  const fileInfo = await FileSystem.getInfoAsync(asset.uri, { md5: true });
  if (!fileInfo.exists || !("md5" in fileInfo) || !fileInfo.md5) {
    throw new Error("无法计算图片 hash");
  }
  const extension = asset.uri.split(".").pop() || "jpg";
  const fileName = `${fileInfo.md5}.${extension}`;
  const target = `${IMAGE_ROOT}${fileName}`;
  const existing = await FileSystem.getInfoAsync(target);

  if (existing.exists) {
    return fileName;
  }

  await FileSystem.copyAsync({ from: asset.uri, to: target });
  return fileName;
}

/**
 * 检查某张图片是否还被任何实体引用。
 */
export function isImageReferenced(state: AppState, fileName: string): boolean {
  for (const shop of state.shops) {
    if (shop.titleImage === fileName || shop.manualGallery.includes(fileName)) return true;
  }
  for (const product of state.products) {
    if (product.image === fileName || product.manualGallery.includes(fileName)) return true;
  }
  for (const checkin of state.checkins) {
    if (checkin.images.some((img) => img.path === fileName)) return true;
  }
  for (const review of state.reviews) {
    if (review.image === fileName || review.gallery.includes(fileName)) return true;
  }
  for (const diary of state.diaries) {
    if (diary.images.some((img) => img.path === fileName)) return true;
  }
  return false;
}

/**
 * 物理删除图片文件。仅在调用方确认无引用后调用。
 */
export async function deleteImageFile(fileName: string) {
  const target = `${IMAGE_ROOT}${fileName}`;
  const info = await FileSystem.getInfoAsync(target);
  if (info.exists) {
    await FileSystem.deleteAsync(target, { idempotent: true });
  }
}

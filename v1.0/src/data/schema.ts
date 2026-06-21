import { CoffeeSnapshot, RecordImageRef } from "../types/coffee";
import { seedSnapshot } from "./seed";

export const SCHEMA_VERSION = 1;

export function normalizeSnapshot(input: Partial<CoffeeSnapshot> | null | undefined): CoffeeSnapshot {
  if (!input) return seedSnapshot;
  const fallbackImage = seedSnapshot.images[0];

  const snapshot: CoffeeSnapshot = {
    schemaVersion: 1,
    images: arrayOrSeed(input.images, seedSnapshot.images).map((image) => ({
      id: text(image.id, fallbackImage.id),
      source: image.source ?? fallbackImage.source,
      title: text(image.title, "未命名图片"),
      tags: strings(image.tags),
      kind: ["shop", "coffee", "gear", "process", "review"].includes(String(image.kind)) ? image.kind : "coffee",
      createdAt: text(image.createdAt, fallbackImage.createdAt),
      updatedAt: text(image.updatedAt, fallbackImage.updatedAt)
    })),
    shops: arrayOrSeed(input.shops, seedSnapshot.shops).map((shop) => ({
      id: text(shop.id, "shop"),
      name: text(shop.name, "未命名店铺"),
      address: text(shop.address),
      city: text(shop.city, "未知"),
      province: text(shop.province),
      area: text(shop.area),
      visits: number(shop.visits),
      coverImageId: text(shop.coverImageId, fallbackImage.id),
      imageIds: strings(shop.imageIds),
      note: text(shop.note),
      createdAt: text(shop.createdAt, fallbackImage.createdAt),
      updatedAt: text(shop.updatedAt, fallbackImage.updatedAt)
    })),
    products: arrayOrSeed(input.products, seedSnapshot.products).map((product) => ({
      id: text(product.id, "product"),
      shopId: text(product.shopId),
      name: text(product.name, "未命名商品"),
      price: text(product.price),
      purchases: number(product.purchases),
      coverImageId: text(product.coverImageId, fallbackImage.id),
      imageIds: strings(product.imageIds),
      tags: strings(product.tags),
      createdAt: text(product.createdAt, fallbackImage.createdAt),
      updatedAt: text(product.updatedAt, fallbackImage.updatedAt)
    })),
    checkins: arrayOrSeed(input.checkins, seedSnapshot.checkins).map((checkin) => ({
      id: text(checkin.id, "checkin"),
      date: text(checkin.date),
      time: text(checkin.time),
      shopId: text(checkin.shopId),
      shopSnapshotName: text(checkin.shopSnapshotName),
      productIds: strings(checkin.productIds),
      imageIds: strings(checkin.imageIds),
      imageRefs: recordImageRefs(checkin.imageRefs, strings(checkin.imageIds), text(checkin.createdAt, fallbackImage.createdAt)),
      note: text(checkin.note),
      createdAt: text(checkin.createdAt, fallbackImage.createdAt),
      updatedAt: text(checkin.updatedAt, fallbackImage.updatedAt)
    })),
    reviews: arrayOrSeed(input.reviews, seedSnapshot.reviews).map((review) => ({
      id: text(review.id, "review"),
      name: text(review.name, "未命名评测"),
      brand: text(review.brand),
      category: text(review.category, "器具评测"),
      channel: text(review.channel),
      channelLink: text(review.channelLink),
      price: text(review.price),
      date: text(review.date),
      coverImageId: text(review.coverImageId, fallbackImage.id),
      imageIds: strings(review.imageIds),
      note: text(review.note),
      ratings: ratings(review.ratings),
      createdAt: text(review.createdAt, fallbackImage.createdAt),
      updatedAt: text(review.updatedAt, fallbackImage.updatedAt)
    })),
    diaries: arrayOrSeed(input.diaries, seedSnapshot.diaries).map((diary) => ({
      id: text(diary.id, "diary"),
      date: text(diary.date),
      time: text(diary.time),
      title: text(diary.title, "未命名日记"),
      combo: text(diary.combo),
      bean: text(diary.bean),
      gear: text(diary.gear),
      reviewIds: strings(diary.reviewIds),
      beanReviewId: text(diary.beanReviewId),
      gearReviewId: text(diary.gearReviewId),
      method: text(diary.method),
      imageIds: strings(diary.imageIds),
      imageRefs: recordImageRefs(diary.imageRefs, strings(diary.imageIds), text(diary.createdAt, fallbackImage.createdAt)),
      note: text(diary.note),
      createdAt: text(diary.createdAt, fallbackImage.createdAt),
      updatedAt: text(diary.updatedAt, fallbackImage.updatedAt)
    }))
  };

  return pruneReferences(snapshot);
}

export function migrateSnapshot(raw: unknown): CoffeeSnapshot {
  if (!raw || typeof raw !== "object") return seedSnapshot;
  const snapshot = raw as Partial<CoffeeSnapshot>;
  return normalizeSnapshot(snapshot);
}

function arrayOrSeed<T>(value: T[] | undefined, seed: T[]) {
  return Array.isArray(value) ? value : seed;
}

function text(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function number(value: unknown, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function strings(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function recordImageRefs(value: unknown, fallbackIds: string[], fallbackCreatedAt: string): RecordImageRef[] {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
      .map((item) => ({
        imageId: text(item.imageId),
        tags: strings(item.tags),
        linkedProductId: optionalText(item.linkedProductId),
        linkedReviewId: optionalText(item.linkedReviewId),
        createdAt: text(item.createdAt, fallbackCreatedAt)
      }))
      .filter((item) => item.imageId);
  }
  return fallbackIds.map((imageId) => ({ imageId, tags: [] as string[], createdAt: fallbackCreatedAt }));
}

function ratings(value: unknown): Array<[string, number]> {
  if (!Array.isArray(value)) return [["推荐度", 4]] as Array<[string, number]>;
  const normalized = value
    .filter((item): item is [string, number] => Array.isArray(item) && typeof item[0] === "string" && typeof item[1] === "number" && Number.isFinite(item[1]))
    .map(([label, score]) => [label, Math.max(0, Math.min(5, score))] as [string, number]);
  return normalized.length ? normalized : [["推荐度", 4]];
}

function pruneReferences(snapshot: CoffeeSnapshot): CoffeeSnapshot {
  const validImageIds = new Set(snapshot.images.map((image) => image.id));
  const validShopIds = new Set(snapshot.shops.map((shop) => shop.id));
  const validProductIds = new Set(snapshot.products.map((product) => product.id));
  const validReviewIds = new Set(snapshot.reviews.map((review) => review.id));
  const fallbackShopId = snapshot.shops[0]?.id ?? "";
  const fallbackImageId = snapshot.images[0]?.id ?? "";
  const validImages = (ids: string[]) => ids.filter((id) => validImageIds.has(id));
  const cover = (id: string) => validImageIds.has(id) ? id : fallbackImageId;

  return {
    ...snapshot,
    shops: snapshot.shops.map((shop) => {
      const coverImageId = cover(shop.coverImageId);
      const imageIds = validImages(shop.imageIds);
      return { ...shop, coverImageId, imageIds: imageIds.length ? imageIds : coverImageId ? [coverImageId] : [] };
    }),
    products: snapshot.products.map((product) => {
      const coverImageId = cover(product.coverImageId);
      const imageIds = validImages(product.imageIds);
      const shopId = validShopIds.has(product.shopId) ? product.shopId : fallbackShopId;
      return { ...product, shopId, coverImageId, imageIds: imageIds.length ? imageIds : coverImageId ? [coverImageId] : [] };
    }),
    checkins: snapshot.checkins.map((checkin) => {
      const shop = snapshot.shops.find((row) => row.id === checkin.shopId);
      return {
        ...checkin,
        shopSnapshotName: checkin.shopSnapshotName || shop?.name || "已删除店铺",
        productIds: checkin.productIds.filter((id) => validProductIds.has(id)),
        imageIds: validImages(checkin.imageIds),
        imageRefs: validRecordImageRefs(checkin.imageRefs, checkin.imageIds)
          .map((ref) => ({ ...ref, linkedProductId: ref.linkedProductId && validProductIds.has(ref.linkedProductId) ? ref.linkedProductId : undefined }))
      };
    }),
    reviews: snapshot.reviews.map((review) => {
      const coverImageId = cover(review.coverImageId);
      const imageIds = validImages(review.imageIds);
      return { ...review, coverImageId, imageIds: imageIds.length ? imageIds : coverImageId ? [coverImageId] : [] };
    }),
    diaries: snapshot.diaries.map((diary) => {
      const beanReviewId = validReviewIds.has(diary.beanReviewId) ? diary.beanReviewId : inferReviewId(snapshot, diary.bean, "咖啡豆");
      const gearReviewId = validReviewIds.has(diary.gearReviewId) ? diary.gearReviewId : inferReviewId(snapshot, diary.gear, "器具");
      const reviewIds = uniqueStrings([...diary.reviewIds.filter((id) => validReviewIds.has(id)), beanReviewId, gearReviewId]);
      return {
        ...diary,
        reviewIds,
        beanReviewId,
        gearReviewId,
        imageIds: validImages(diary.imageIds),
        imageRefs: validRecordImageRefs(diary.imageRefs, diary.imageIds)
          .map((ref) => ({ ...ref, linkedReviewId: ref.linkedReviewId && validReviewIds.has(ref.linkedReviewId) ? ref.linkedReviewId : undefined }))
      };
    })
  };

  function validRecordImageRefs(refs: RecordImageRef[], fallbackIds: string[]): RecordImageRef[] {
    const normalizedRefs = refs.length ? refs : fallbackIds.map((imageId) => ({ imageId, tags: [] as string[], createdAt: snapshot.images.find((image) => image.id === imageId)?.createdAt ?? "" }));
    return normalizedRefs
      .filter((ref) => validImageIds.has(ref.imageId))
      .map((ref) => ({ ...ref, tags: uniqueStrings(ref.tags), createdAt: ref.createdAt || snapshot.images.find((image) => image.id === ref.imageId)?.createdAt || "" }));
  }
}

function inferReviewId(snapshot: CoffeeSnapshot, label: string, categoryToken: string) {
  const normalized = label.trim();
  if (!normalized) return "";
  return snapshot.reviews.find((review) => (
    review.category.includes(categoryToken)
    && (review.name === normalized || review.brand === normalized || normalized.includes(review.name) || review.name.includes(normalized))
  ))?.id ?? "";
}

function uniqueStrings(values: string[]) {
  return [...new Set(values.filter(Boolean))];
}

function optionalText(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

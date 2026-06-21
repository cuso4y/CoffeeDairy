import { CoffeeSnapshot, Diary, EntityId, GalleryFilter, GalleryImage, ImageAsset } from "../types/coffee";
import { formatMonthLabel, isDateKey, monthKey } from "../utils/date";

export function imageById(data: CoffeeSnapshot, id: EntityId | undefined): ImageAsset | undefined {
  return data.images.find((image) => image.id === id);
}

export function productsForShop(data: CoffeeSnapshot, shopId: EntityId) {
  return data.products.filter((product) => product.shopId === shopId);
}

export function checkinsForShop(data: CoffeeSnapshot, shopId: EntityId) {
  return data.checkins
    .filter((checkin) => checkin.shopId === shopId)
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
}

export function shopGalleryImages(data: CoffeeSnapshot, shopId: EntityId) {
  const shop = data.shops.find((row) => row.id === shopId);
  const manualIds = shop?.imageIds ?? [];
  const checkinIds = data.checkins
    .filter((checkin) => checkin.shopId === shopId)
    .flatMap((checkin) => imageRefsForRecord(checkin.imageRefs, checkin.imageIds, data).map((ref) => ref.imageId));
  return imageAssetsByIds(data, [...manualIds, ...checkinIds]);
}

export function productGalleryImages(data: CoffeeSnapshot, productId: EntityId) {
  const product = data.products.find((row) => row.id === productId);
  const manualIds = product?.imageIds ?? [];
  const checkinIds = data.checkins
    .flatMap((checkin) => imageRefsForRecord(checkin.imageRefs, checkin.imageIds, data))
    .filter((ref) => ref.linkedProductId === productId)
    .map((ref) => ref.imageId);
  return imageAssetsByIds(data, [...manualIds, ...checkinIds]);
}

export function shopVisitCount(data: CoffeeSnapshot, shopId: EntityId) {
  return data.checkins.filter((checkin) => checkin.shopId === shopId).length;
}

export function productPurchaseCount(data: CoffeeSnapshot, productId: EntityId) {
  return data.checkins.filter((checkin) => checkin.productIds.includes(productId)).length;
}

export function checkinsForDate(data: CoffeeSnapshot, date: string) {
  return data.checkins.filter((checkin) => checkin.date === date).sort((a, b) => b.time.localeCompare(a.time));
}

export function diariesForDate(data: CoffeeSnapshot, date: string) {
  return data.diaries.filter((diary) => diary.date === date).sort((a, b) => b.time.localeCompare(a.time));
}

export function reviewsForDiary(data: CoffeeSnapshot, diary: Diary) {
  return diary.reviewIds
    .map((id) => data.reviews.find((review) => review.id === id))
    .filter((review): review is NonNullable<typeof review> => Boolean(review));
}

export function diariesForReview(data: CoffeeSnapshot, reviewId: EntityId) {
  return data.diaries
    .filter((diary) => diary.reviewIds.includes(reviewId) || diary.beanReviewId === reviewId || diary.gearReviewId === reviewId)
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
}

export function reviewGalleryImages(data: CoffeeSnapshot, reviewId: EntityId) {
  const review = data.reviews.find((row) => row.id === reviewId);
  const manualIds = review?.imageIds ?? [];
  const diaryIds = data.diaries
    .flatMap((diary) => imageRefsForRecord(diary.imageRefs, diary.imageIds, data))
    .filter((ref) => ref.linkedReviewId === reviewId)
    .map((ref) => ref.imageId);
  return imageAssetsByIds(data, [...manualIds, ...diaryIds]);
}

export function groupedCheckins(data: CoffeeSnapshot) {
  return data.checkins.reduce<Record<string, typeof data.checkins>>((groups, checkin) => {
    const label = isDateKey(checkin.date) ? formatMonthLabel(monthKey(checkin.date)) : "日期未设置";
    groups[label] = [...(groups[label] ?? []), checkin];
    return groups;
  }, {});
}

export function reviewCategories(data: CoffeeSnapshot) {
  return data.reviews.reduce<Array<{ label: string; count: number }>>((items, review) => {
    const existing = items.find((item) => item.label === review.category);
    if (existing) existing.count += 1;
    else items.push({ label: review.category, count: 1 });
    return items;
  }, []);
}

export function makeGalleryImages(data: CoffeeSnapshot): GalleryImage[] {
  const images: GalleryImage[] = [];

  for (const shop of data.shops) {
    for (const imageId of shop.imageIds) {
      const image = imageById(data, imageId);
      if (!image) continue;
      images.push({
        id: `shop-${shop.id}-${imageId}`,
        imageId,
        source: image.source,
        title: shop.name,
        subtitle: shop.address,
        group: shop.area,
        shopGroup: shop.name,
        type: "咖啡店",
        tags: [...image.tags, shop.city],
        target: { type: "shop", id: shop.id }
      });
    }
  }

  for (const product of data.products) {
    const shop = data.shops.find((row) => row.id === product.shopId);
    for (const imageId of product.imageIds) {
      const image = imageById(data, imageId);
      if (!image) continue;
      images.push({
        id: `product-${product.id}-${imageId}`,
        imageId,
        source: image.source,
        title: product.name,
        subtitle: shop?.name ?? "已删除店铺",
        group: product.name,
        shopGroup: shop?.name,
        productGroup: product.name,
        type: "咖啡店",
        tags: [...image.tags, ...product.tags],
        target: { type: "product", id: product.id }
      });
    }
  }

  for (const checkin of data.checkins) {
    const shop = data.shops.find((row) => row.id === checkin.shopId);
    const dateGroup = isDateKey(checkin.date) ? formatMonthLabel(monthKey(checkin.date)) : "日期未设置";
    for (const ref of imageRefsForRecord(checkin.imageRefs, checkin.imageIds, data)) {
      const image = imageById(data, ref.imageId);
      if (!image) continue;
      const linkedProduct = ref.linkedProductId ? data.products.find((product) => product.id === ref.linkedProductId) : undefined;
      images.push({
        id: `checkin-${checkin.id}-${ref.imageId}`,
        imageId: ref.imageId,
        source: image.source,
        title: shop?.name ?? (checkin.shopSnapshotName || "已删除店铺"),
        subtitle: `${checkin.date} ${checkin.time}`,
        group: dateGroup,
        dateGroup,
        shopGroup: shop?.name ?? (checkin.shopSnapshotName || "已删除店铺"),
        productGroup: linkedProduct?.name,
        type: "咖啡店",
        tags: ref.tags,
        target: { type: "checkin", id: checkin.id }
      });
    }
  }

  for (const diary of data.diaries) {
    const dateGroup = isDateKey(diary.date) ? formatMonthLabel(monthKey(diary.date)) : "日期未设置";
    for (const ref of imageRefsForRecord(diary.imageRefs, diary.imageIds, data)) {
      const image = imageById(data, ref.imageId);
      if (!image) continue;
      const linkedReview = ref.linkedReviewId ? data.reviews.find((review) => review.id === ref.linkedReviewId) : undefined;
      images.push({
        id: `diary-${diary.id}-${ref.imageId}`,
        imageId: ref.imageId,
        source: image.source,
        title: diary.title,
        subtitle: `${diary.date} ${diary.time}`,
        group: diary.gear,
        dateGroup,
        gearGroup: linkedReview?.category.includes("器具") ? linkedReview.name : diary.gear,
        type: "手作",
        tags: ref.tags,
        target: { type: "diary", id: diary.id }
      });
    }
  }

  for (const review of data.reviews) {
    for (const imageId of review.imageIds) {
      const image = imageById(data, imageId);
      if (!image) continue;
      images.push({
        id: `review-${review.id}-${imageId}`,
        imageId,
        source: image.source,
        title: review.name,
        subtitle: review.category,
        group: review.category,
        gearGroup: review.category.includes("器具") ? review.name : undefined,
        type: "评测",
        tags: [...image.tags, review.category.replace("评测", "")],
        target: { type: "review", id: review.id }
      });
    }
  }

  return images;
}

function imageAssetsByIds(data: CoffeeSnapshot, imageIds: string[]) {
  const seen = new Set<string>();
  return imageIds
    .filter((id) => {
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .map((id) => imageById(data, id))
    .filter((image): image is ImageAsset => Boolean(image));
}

export function groupGallery(images: GalleryImage[], filter: GalleryFilter) {
  return images.reduce<Record<string, GalleryImage[]>>((groups, image) => {
    const keys = groupKeysForImage(image, filter);
    for (const key of keys) {
      groups[key] = [...(groups[key] ?? []), image];
    }
    return groups;
  }, {});
}

function groupKeysForImage(image: GalleryImage, filter: GalleryFilter) {
  switch (filter) {
    case "date":
      return [image.dateGroup ?? (isDateKey(image.subtitle.slice(0, 10)) ? image.subtitle.slice(0, 7) : image.group || "日期未设置")];
    case "type":
      return [image.type];
    case "shop":
      return [(image.shopGroup ?? image.group) || image.title];
    case "product":
      return [(image.productGroup ?? image.group) || image.title];
    case "gear":
      return [(image.gearGroup ?? image.group) || image.title];
    case "tag": {
      const tags = image.tags.map((tag) => tag.trim()).filter(Boolean);
      return tags.length ? tags : ["未标记"];
    }
  }
}

function imageRefsForRecord(
  record: Array<{ imageId: string; tags: string[]; linkedProductId?: string; linkedReviewId?: string }> | undefined,
  imageIds: string[],
  data: CoffeeSnapshot
): Array<{ imageId: string; tags: string[]; linkedProductId?: string; linkedReviewId?: string }> {
  if (record?.length) return record;
  return imageIds.map((imageId) => ({ imageId, tags: imageById(data, imageId)?.tags ?? [] }));
}

import { CoffeeSnapshot, EntityTarget, ImageReference } from "../../types/coffee";

export function findImageReferences(data: CoffeeSnapshot, imageId: string): ImageReference[] {
  const refs: ImageReference[] = [];

  for (const shop of data.shops) {
    if (shop.coverImageId === imageId || shop.imageIds.includes(imageId)) {
      refs.push({ type: "店铺", title: shop.name, subtitle: shop.address, target: { type: "shop", id: shop.id } });
    }
  }

  for (const product of data.products) {
    if (product.coverImageId === imageId || product.imageIds.includes(imageId)) {
      const shop = data.shops.find((row) => row.id === product.shopId);
      refs.push({ type: "商品", title: product.name, subtitle: shop?.name ?? "已删除店铺", target: { type: "product", id: product.id } });
    }
  }

  for (const checkin of data.checkins) {
    if (checkin.imageIds.includes(imageId)) {
      const shop = data.shops.find((row) => row.id === checkin.shopId);
      refs.push({ type: "打卡", title: shop?.name ?? (checkin.shopSnapshotName || "已删除店铺"), subtitle: `${checkin.date} ${checkin.time}`, target: { type: "checkin", id: checkin.id } });
    }
  }

  for (const review of data.reviews) {
    if (review.coverImageId === imageId || review.imageIds.includes(imageId)) {
      refs.push({ type: "评测", title: review.name, subtitle: review.category, target: { type: "review", id: review.id } });
    }
  }

  for (const diary of data.diaries) {
    if (diary.imageIds.includes(imageId)) {
      refs.push({ type: "日记", title: diary.title || diary.bean, subtitle: `${diary.date} ${diary.time}`, target: { type: "diary", id: diary.id } });
    }
  }

  return refs;
}

export function targetToRoute(target: EntityTarget) {
  switch (target.type) {
    case "shop":
      return ["ShopDetail", { id: target.id }] as const;
    case "product":
      return ["ProductDetail", { id: target.id }] as const;
    case "checkin":
      return ["CheckinDetail", { id: target.id }] as const;
    case "review":
      return ["ReviewDetail", { id: target.id }] as const;
    case "diary":
      return ["DiaryDetail", { id: target.id }] as const;
  }
}

import { formatMonthKey } from "../lib/format";
import { AppState, GalleryGroupMode, HandmadeReview, ImageRef, ReviewCategory } from "../types";

export function getShopByToken(state: AppState, token?: string) {
  return state.shops.find((shop) => shop.token === token);
}

export function getProductByToken(state: AppState, token?: string) {
  return state.products.find((product) => product.token === token);
}

export function getReviewByToken(state: AppState, token?: string) {
  return state.reviews.find((review) => review.token === token);
}

export function getShopProducts(state: AppState, shopToken: string) {
  return state.products.filter((product) => product.shopToken === shopToken);
}

export function getShopCheckins(state: AppState, shopToken: string) {
  return state.checkins.filter((checkin) => checkin.shopToken === shopToken);
}

export function getProductCheckins(state: AppState, productToken: string) {
  return state.checkins.filter((checkin) => checkin.productTokens.includes(productToken));
}

export function getReviewDiaries(state: AppState, reviewToken: string) {
  return state.diaries.filter((diary) => diary.reviewTokens.includes(reviewToken));
}

export function getVisitCount(state: AppState, shopToken: string) {
  return getShopCheckins(state, shopToken).length;
}

export function getPurchaseCount(state: AppState, productToken: string) {
  return getProductCheckins(state, productToken).length;
}

export function getAverageRating(review: HandmadeReview) {
  const values = Object.values(review.ratings).filter((value): value is number => typeof value === "number");
  if (!values.length) {
    return undefined;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function getShopGalleryImages(state: AppState, shopToken: string) {
  const shop = getShopByToken(state, shopToken);
  const cover = shop?.titleImage ? [{ path: shop.titleImage, tags: ["店景"], createdAt: shop.createdAt } as ImageRef] : [];
  const manual = (shop?.manualGallery || []).map((path) => ({ path, tags: ["店景"], createdAt: shop?.createdAt || new Date().toISOString() } as ImageRef));
  const checkinImages = getShopCheckins(state, shopToken).flatMap((checkin) => checkin.images);
  return uniqueImagesByPath([...cover, ...manual, ...checkinImages]);
}

export function getProductGalleryImages(state: AppState, productToken: string) {
  const product = getProductByToken(state, productToken);
  const cover = product?.image ? [{ path: product.image, tags: ["商品名"], linkedProductToken: productToken, createdAt: product.createdAt } as ImageRef] : [];
  const manual = (product?.manualGallery || []).map((path) => ({ path, tags: ["商品名"], linkedProductToken: productToken, createdAt: product?.createdAt || new Date().toISOString() } as ImageRef));
  const linked = state.checkins.flatMap((checkin) => checkin.images.filter((image) => image.linkedProductToken === productToken));
  return uniqueImagesByPath([...cover, ...manual, ...linked]);
}

export function getReviewGalleryImages(review: HandmadeReview) {
  const images = [
    ...(review.image ? [{ path: review.image, tags: ["器具"], linkedReviewToken: review.token, createdAt: review.createdAt } as ImageRef] : []),
    ...review.gallery.map((path) => ({ path, tags: ["器具"], linkedReviewToken: review.token, createdAt: review.createdAt } as ImageRef))
  ];
  return uniqueImagesByPath(images);
}

function uniqueImagesByPath(images: ImageRef[]) {
  const seen = new Set<string>();
  return images.filter((image) => {
    if (seen.has(image.path)) return false;
    seen.add(image.path);
    return true;
  });
}

export function filterReviewsByCategory(reviews: HandmadeReview[], category: ReviewCategory | "全部") {
  if (category === "全部") {
    return reviews;
  }
  return reviews.filter((review) => review.category === category);
}

export function buildGalleryGroups(state: AppState, mode: GalleryGroupMode) {
  const images = [
    ...state.shops.flatMap((shop) =>
      [shop.titleImage, ...shop.manualGallery].filter(Boolean).map((path) => ({
        image: { path: path as string, tags: ["店景"], createdAt: shop.createdAt } as ImageRef,
        type: "Cafe 店铺图片",
        checkinToken: undefined,
        shopToken: shop.token,
        productToken: undefined,
        diaryToken: undefined,
        reviewToken: undefined
      }))
    ),
    ...state.products.flatMap((product) =>
      [product.image, ...product.manualGallery].filter(Boolean).map((path) => ({
        image: { path: path as string, tags: ["商品名"], linkedProductToken: product.token, createdAt: product.createdAt } as ImageRef,
        type: "Cafe 商品图片",
        checkinToken: undefined,
        shopToken: product.shopToken,
        productToken: product.token,
        diaryToken: undefined,
        reviewToken: undefined
      }))
    ),
    ...state.checkins.flatMap((checkin) =>
      checkin.images.map((image) => ({
        image,
        type: "Cafe 打卡图片",
        checkinToken: checkin.token,
        shopToken: checkin.shopToken,
        productToken: image.linkedProductToken,
        diaryToken: undefined,
        reviewToken: undefined
      }))
    ),
    ...state.reviews.flatMap((review) =>
      [review.image, ...review.gallery].filter(Boolean).map((path) => ({
        image: { path: path as string, tags: [review.category === "咖啡豆" ? "咖啡豆" : "器具"], linkedReviewToken: review.token, createdAt: review.createdAt } as ImageRef,
        type: "HandMade 评测图片",
        checkinToken: undefined,
        shopToken: undefined,
        productToken: undefined,
        diaryToken: undefined,
        reviewToken: review.token
      }))
    ),
    ...state.diaries.flatMap((diary) =>
      diary.images.map((image) => ({
        image,
        type: "HandMade 日记图片",
        checkinToken: undefined,
        shopToken: undefined,
        productToken: undefined,
        diaryToken: diary.token,
        reviewToken: image.linkedReviewToken
      }))
    )
  ].sort((a, b) => b.image.createdAt.localeCompare(a.image.createdAt));

  // 全局去重：同一 path 的图片只保留第一次出现
  const seen = new Set<string>();
  const deduped = images.filter((item) => {
    if (seen.has(item.image.path)) return false;
    seen.add(item.image.path);
    return true;
  });

  return deduped.reduce<Record<string, typeof deduped>>((groups, item) => {
    let key = "未分组";
    if (mode === "日期") key = formatMonthKey(item.image.createdAt);
    if (mode === "类型") key = item.type;
    if (mode === "商品" && item.productToken) key = getProductByToken(state, item.productToken)?.name || "未关联商品";
    if (mode === "店铺" && item.shopToken) key = getShopByToken(state, item.shopToken)?.name || "未关联店铺";
    if (mode === "器具" && item.reviewToken) key = getReviewByToken(state, item.reviewToken)?.name || "未关联器具";
    if (mode === "标签") key = item.image.tags[0] || "未标记";
    groups[key] = [...(groups[key] || []), item];
    return groups;
  }, {});
}

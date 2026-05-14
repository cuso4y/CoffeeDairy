import { formatMonthKey } from "../lib/format";
import { AppState, GalleryGroupMode, HandmadeReview, ReviewCategory } from "../types";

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

export function filterReviewsByCategory(reviews: HandmadeReview[], category: ReviewCategory | "全部") {
  if (category === "全部") {
    return reviews;
  }
  return reviews.filter((review) => review.category === category);
}

export function buildGalleryGroups(state: AppState, mode: GalleryGroupMode) {
  const images = [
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
  ];

  return images.reduce<Record<string, typeof images>>((groups, item) => {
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

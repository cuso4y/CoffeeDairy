import { PropsWithChildren, createContext, useContext, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { CoffeeSnapshot, Checkin, Diary, EntityId, EntityTarget, ImageAsset, Product, RecordImageRef, Review, Shop } from "../types/coffee";
import { makeId, touch } from "../utils/ids";
import { todayKey, nowTime } from "../utils/date";
import { seedSnapshot } from "../data/seed";
import { AsyncStorageCoffeeRepository } from "../data/repositories/AsyncStorageCoffeeRepository";

type State = CoffeeSnapshot;

type Action =
  | { type: "replace"; snapshot: CoffeeSnapshot }
  | { type: "addImage"; image: ImageAsset }
  | { type: "upsertShop"; shop: Shop }
  | { type: "deleteShop"; id: EntityId }
  | { type: "upsertProduct"; product: Product }
  | { type: "deleteProduct"; id: EntityId }
  | { type: "upsertCheckin"; checkin: Checkin }
  | { type: "deleteCheckin"; id: EntityId }
  | { type: "upsertReview"; review: Review }
  | { type: "deleteReview"; id: EntityId }
  | { type: "upsertDiary"; diary: Diary }
  | { type: "deleteDiary"; id: EntityId }
  | { type: "updateImageReferenceTags"; target: EntityTarget; imageId: EntityId; tags: string[] }
  | { type: "removeImageReference"; target: EntityTarget; imageId: EntityId };

type CoffeeActions = {
  addImage(image: ImageAsset): void;
  saveShop(input: Partial<Shop> & Pick<Shop, "name">): Shop;
  deleteShop(id: EntityId): void;
  saveProduct(input: Partial<Product> & Pick<Product, "name" | "shopId">): Product;
  deleteProduct(id: EntityId): void;
  saveCheckin(input: Partial<Checkin> & Pick<Checkin, "shopId">): Checkin;
  deleteCheckin(id: EntityId): void;
  saveReview(input: Partial<Review> & Pick<Review, "name">): Review;
  deleteReview(id: EntityId): void;
  saveDiary(input: Partial<Diary> & Pick<Diary, "title">): Diary;
  deleteDiary(id: EntityId): void;
  updateImageReferenceTags(target: EntityTarget, imageId: EntityId, tags: string[]): void;
  removeImageReference(target: EntityTarget, imageId: EntityId): void;
  reset(): Promise<void>;
};

type CoffeeContextValue = {
  data: State;
  hydrated: boolean;
  error: string | null;
  actions: CoffeeActions;
};

const CoffeeContext = createContext<CoffeeContextValue | null>(null);
const repository = new AsyncStorageCoffeeRepository();

export function CoffeeStoreProvider({ children }: PropsWithChildren) {
  const [data, dispatch] = useReducer(reducer, seedSnapshot);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    let mounted = true;
    repository
      .loadSnapshot()
      .then((snapshot) => {
        if (mounted) dispatch({ type: "replace", snapshot });
      })
      .catch((err) => {
        console.error("Failed to load CoffeeDairy snapshot", err);
        if (mounted) setError("读取本地数据失败，已载入默认样例。");
      })
      .finally(() => {
        if (mounted) setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const nextSave = saveQueue.current
      .catch(() => undefined)
      .then(() => repository.saveSnapshot(data));
    saveQueue.current = nextSave;
    nextSave
      .then(() => setError(null))
      .catch((err) => {
        console.error("Failed to save CoffeeDairy snapshot", err);
        setError("保存失败，请稍后再试。");
      });
  }, [data, hydrated]);

  const actions = useMemo<CoffeeActions>(() => ({
    addImage(image) {
      dispatch({ type: "addImage", image });
    },
    saveShop(input) {
      const fallbackImage = data.images[0]?.id ?? "img-shop-1";
      const coverImageId = imageExists(data.images, input.coverImageId) ? input.coverImageId : fallbackImage;
      const shop = touch<Shop>({
        id: input.id ?? makeId("shop"),
        name: clean(input.name),
        address: clean(input.address),
        city: clean(input.city, "未知"),
        province: clean(input.province),
        area: clean(input.area),
        visits: input.visits ?? 0,
        coverImageId,
        imageIds: imageIdsOrFallback(data.images, input.imageIds, coverImageId),
        note: clean(input.note),
        createdAt: input.createdAt
      });
      dispatch({ type: "upsertShop", shop });
      return shop;
    },
    deleteShop(id) {
      dispatch({ type: "deleteShop", id });
    },
    saveProduct(input) {
      const fallbackImage = data.images.find((image) => image.kind === "coffee")?.id ?? data.images[0]?.id ?? "img-coffee-1";
      const coverImageId = imageExists(data.images, input.coverImageId) ? input.coverImageId : fallbackImage;
      const shopId = data.shops.some((shop) => shop.id === input.shopId) ? input.shopId : data.shops[0]?.id ?? input.shopId;
      const product = touch<Product>({
        id: input.id ?? makeId("product"),
        shopId,
        name: clean(input.name),
        price: clean(input.price),
        purchases: input.purchases ?? 0,
        coverImageId,
        imageIds: imageIdsOrFallback(data.images, input.imageIds, coverImageId),
        tags: uniqueStrings(input.tags),
        createdAt: input.createdAt
      });
      dispatch({ type: "upsertProduct", product });
      return product;
    },
    deleteProduct(id) {
      dispatch({ type: "deleteProduct", id });
    },
    saveCheckin(input) {
      const shop = data.shops.find((row) => row.id === input.shopId);
      const productIds = uniqueStrings(input.productIds).filter((id) => data.products.some((product) => product.id === id));
      const imageRefs = imageRefsOrFallback(data.images, input.imageRefs, input.imageIds)
        .map((ref) => ({ ...ref, linkedProductId: ref.linkedProductId && productIds.includes(ref.linkedProductId) ? ref.linkedProductId : undefined }));
      const checkin = touch<Checkin>({
        id: input.id ?? makeId("checkin"),
        date: input.date ?? todayKey(),
        time: input.time ?? nowTime(),
        shopId: input.shopId,
        shopSnapshotName: clean(input.shopSnapshotName, shop?.name ?? "已删除店铺"),
        productIds,
        imageIds: imageRefs.map((ref) => ref.imageId),
        imageRefs,
        note: clean(input.note),
        createdAt: input.createdAt
      });
      dispatch({ type: "upsertCheckin", checkin });
      return checkin;
    },
    deleteCheckin(id) {
      dispatch({ type: "deleteCheckin", id });
    },
    saveReview(input) {
      const fallbackImage = data.images.find((image) => image.kind === "gear")?.id ?? data.images[0]?.id ?? "img-gear-1";
      const coverImageId = imageExists(data.images, input.coverImageId) ? input.coverImageId : fallbackImage;
      const review = touch<Review>({
        id: input.id ?? makeId("review"),
        name: clean(input.name),
        brand: clean(input.brand),
        category: clean(input.category, "器具评测"),
        channel: clean(input.channel),
        channelLink: clean(input.channelLink),
        price: clean(input.price),
        date: input.date ?? todayKey(),
        coverImageId,
        imageIds: imageIdsOrFallback(data.images, input.imageIds, coverImageId),
        note: clean(input.note),
        ratings: input.ratings ?? [["推荐度", 4]],
        createdAt: input.createdAt
      });
      dispatch({ type: "upsertReview", review });
      return review;
    },
    deleteReview(id) {
      dispatch({ type: "deleteReview", id });
    },
    saveDiary(input) {
      const reviewIds = uniqueStrings(input.reviewIds).filter((id) => reviewExists(data.reviews, id));
      const beanReviewId = chooseReviewId(data.reviews, input.beanReviewId, reviewIds, "咖啡豆");
      const gearReviewId = chooseReviewId(data.reviews, input.gearReviewId, reviewIds, "器具");
      const beanReview = data.reviews.find((review) => review.id === beanReviewId);
      const gearReview = data.reviews.find((review) => review.id === gearReviewId);
      const linkedReviewIds = uniqueStrings([...reviewIds, beanReviewId, gearReviewId]);
      const imageRefs = imageRefsOrFallback(data.images, input.imageRefs, input.imageIds)
        .map((ref) => ({ ...ref, linkedReviewId: ref.linkedReviewId && linkedReviewIds.includes(ref.linkedReviewId) ? ref.linkedReviewId : undefined }));
      const diary = touch<Diary>({
        id: input.id ?? makeId("diary"),
        date: input.date ?? todayKey(),
        time: input.time ?? nowTime(),
        title: clean(input.title),
        combo: clean(input.combo),
        bean: clean(input.bean, beanReview?.name ?? ""),
        gear: clean(input.gear, gearReview?.name ?? ""),
        reviewIds: linkedReviewIds,
        beanReviewId,
        gearReviewId,
        method: clean(input.method),
        imageIds: imageRefs.map((ref) => ref.imageId),
        imageRefs,
        note: clean(input.note),
        createdAt: input.createdAt
      });
      dispatch({ type: "upsertDiary", diary });
      return diary;
    },
    deleteDiary(id) {
      dispatch({ type: "deleteDiary", id });
    },
    updateImageReferenceTags(target, imageId, tags) {
      dispatch({ type: "updateImageReferenceTags", target, imageId, tags: uniqueStrings(tags) });
    },
    removeImageReference(target, imageId) {
      dispatch({ type: "removeImageReference", target, imageId });
    },
    async reset() {
      const snapshot = await repository.resetSnapshot();
      dispatch({ type: "replace", snapshot });
    }
  }), [data.images, data.products, data.reviews, data.shops]);

  const value = useMemo(() => ({ data, hydrated, error, actions }), [actions, data, error, hydrated]);
  return <CoffeeContext.Provider value={value}>{children}</CoffeeContext.Provider>;
}

export function useCoffee() {
  const value = useContext(CoffeeContext);
  if (!value) throw new Error("useCoffee must be used inside CoffeeStoreProvider");
  return value;
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "replace":
      return action.snapshot;
    case "addImage":
      return { ...state, images: upsert(state.images, action.image) };
    case "upsertShop":
      return { ...state, shops: upsert(state.shops, action.shop) };
    case "deleteShop":
      const removedProductIds = new Set(state.products.filter((row) => row.shopId === action.id).map((row) => row.id));
      return {
        ...state,
        shops: state.shops.filter((row) => row.id !== action.id),
        products: state.products.filter((row) => row.shopId !== action.id),
        checkins: state.checkins.map((row) => row.shopId === action.id ? {
          ...row,
          productIds: row.productIds.filter((id) => !removedProductIds.has(id)),
          imageRefs: row.imageRefs.map((ref) => ref.linkedProductId && removedProductIds.has(ref.linkedProductId) ? { ...ref, linkedProductId: undefined } : ref)
        } : row)
      };
    case "upsertProduct":
      return { ...state, products: upsert(state.products, action.product) };
    case "deleteProduct":
      return {
        ...state,
        products: state.products.filter((row) => row.id !== action.id),
        checkins: state.checkins.map((row) => ({
          ...row,
          productIds: row.productIds.filter((id) => id !== action.id),
          imageRefs: row.imageRefs.map((ref) => ref.linkedProductId === action.id ? { ...ref, linkedProductId: undefined } : ref)
        }))
      };
    case "upsertCheckin":
      return { ...state, checkins: upsert(state.checkins, action.checkin) };
    case "deleteCheckin":
      return { ...state, checkins: state.checkins.filter((row) => row.id !== action.id) };
    case "upsertReview":
      return { ...state, reviews: upsert(state.reviews, action.review) };
    case "deleteReview":
      return {
        ...state,
        reviews: state.reviews.filter((row) => row.id !== action.id),
        diaries: state.diaries.map((row) => ({
          ...row,
          reviewIds: row.reviewIds.filter((id) => id !== action.id),
          beanReviewId: row.beanReviewId === action.id ? "" : row.beanReviewId,
          gearReviewId: row.gearReviewId === action.id ? "" : row.gearReviewId,
          imageRefs: row.imageRefs.map((ref) => ref.linkedReviewId === action.id ? { ...ref, linkedReviewId: undefined } : ref)
        }))
      };
    case "upsertDiary":
      return { ...state, diaries: upsert(state.diaries, action.diary) };
    case "deleteDiary":
      return { ...state, diaries: state.diaries.filter((row) => row.id !== action.id) };
    case "updateImageReferenceTags":
      return updateImageReferenceTags(state, action.target, action.imageId, action.tags);
    case "removeImageReference":
      return removeImageReference(state, action.target, action.imageId);
  }
}

function upsert<T extends { id: string }>(rows: T[], row: T) {
  return rows.some((item) => item.id === row.id) ? rows.map((item) => (item.id === row.id ? row : item)) : [row, ...rows];
}

function clean(value: string | undefined, fallback = "") {
  const next = value?.trim() ?? "";
  return next || fallback;
}

function uniqueStrings(values: string[] | undefined) {
  return Array.from(new Set((values ?? []).map((value) => value.trim()).filter(Boolean)));
}

function imageExists(images: ImageAsset[], id: string | undefined): id is string {
  return Boolean(id && images.some((image) => image.id === id));
}

function reviewExists(reviews: Review[], id: string | undefined): id is string {
  return Boolean(id && reviews.some((review) => review.id === id));
}

function chooseReviewId(reviews: Review[], preferredId: string | undefined, selectedIds: string[], categoryToken: string) {
  if (preferredId && reviews.some((review) => review.id === preferredId && review.category.includes(categoryToken))) return preferredId;
  return selectedIds.find((id) => reviews.some((review) => review.id === id && review.category.includes(categoryToken))) ?? "";
}

function imageIdsOrFallback(images: ImageAsset[], ids: string[] | undefined, fallback: string | undefined) {
  const validIds = uniqueStrings(ids).filter((id) => imageExists(images, id));
  return validIds.length ? validIds : fallback ? [fallback] : [];
}

function imageRefsOrFallback(images: ImageAsset[], refs: RecordImageRef[] | undefined, ids: string[] | undefined) {
  const byId = new Map(images.map((image) => [image.id, image]));
  const refByImageId = new Map((refs ?? []).map((ref) => [ref.imageId, ref]));
  const requestedIds = uniqueStrings(ids);
  const requestedRefs = requestedIds.length ? requestedIds.map((imageId) => {
    const image = byId.get(imageId);
    return refByImageId.get(imageId) ?? { imageId, tags: image?.tags ?? [], createdAt: image?.createdAt ?? new Date().toISOString() };
  }) : (refs ?? []);
  const seen = new Set<string>();
  return requestedRefs
    .filter((ref) => {
      if (!byId.has(ref.imageId) || seen.has(ref.imageId)) return false;
      seen.add(ref.imageId);
      return true;
    })
    .map((ref) => ({
      imageId: ref.imageId,
      tags: uniqueStrings(ref.tags),
      linkedProductId: cleanOptional(ref.linkedProductId),
      linkedReviewId: cleanOptional(ref.linkedReviewId),
      createdAt: ref.createdAt || byId.get(ref.imageId)?.createdAt || new Date().toISOString()
    }));
}

function cleanOptional(value: string | undefined) {
  const next = value?.trim();
  return next || undefined;
}

function updateImageReferenceTags(state: State, target: EntityTarget, imageId: EntityId, tags: string[]): State {
  switch (target.type) {
    case "checkin":
      return {
        ...state,
        checkins: state.checkins.map((checkin) => checkin.id === target.id ? {
          ...checkin,
          imageRefs: checkin.imageRefs.map((ref) => ref.imageId === imageId ? { ...ref, tags } : ref)
        } : checkin)
      };
    case "diary":
      return {
        ...state,
        diaries: state.diaries.map((diary) => diary.id === target.id ? {
          ...diary,
          imageRefs: diary.imageRefs.map((ref) => ref.imageId === imageId ? { ...ref, tags } : ref)
        } : diary)
      };
    case "shop":
    case "product":
    case "review":
      return {
        ...state,
        images: state.images.map((image) => image.id === imageId ? { ...image, tags, updatedAt: new Date().toISOString() } : image)
      };
  }
}

function removeImageReference(state: State, target: EntityTarget, imageId: EntityId): State {
  switch (target.type) {
    case "shop":
      return {
        ...state,
        shops: state.shops.map((shop) => shop.id === target.id ? {
          ...shop,
          coverImageId: nextCoverImageId(shop.coverImageId, shop.imageIds, imageId),
          imageIds: shop.imageIds.filter((id) => id !== imageId)
        } : shop)
      };
    case "product":
      return {
        ...state,
        products: state.products.map((product) => product.id === target.id ? {
          ...product,
          coverImageId: nextCoverImageId(product.coverImageId, product.imageIds, imageId),
          imageIds: product.imageIds.filter((id) => id !== imageId)
        } : product)
      };
    case "checkin":
      return {
        ...state,
        checkins: state.checkins.map((checkin) => checkin.id === target.id ? {
          ...checkin,
          imageIds: checkin.imageIds.filter((id) => id !== imageId),
          imageRefs: checkin.imageRefs.filter((ref) => ref.imageId !== imageId)
        } : checkin)
      };
    case "review":
      return {
        ...state,
        reviews: state.reviews.map((review) => review.id === target.id ? {
          ...review,
          coverImageId: nextCoverImageId(review.coverImageId, review.imageIds, imageId),
          imageIds: review.imageIds.filter((id) => id !== imageId)
        } : review)
      };
    case "diary":
      return {
        ...state,
        diaries: state.diaries.map((diary) => diary.id === target.id ? {
          ...diary,
          imageIds: diary.imageIds.filter((id) => id !== imageId),
          imageRefs: diary.imageRefs.filter((ref) => ref.imageId !== imageId)
        } : diary)
      };
  }
}

function nextCoverImageId(currentCoverId: EntityId, imageIds: EntityId[], removingImageId: EntityId) {
  if (currentCoverId !== removingImageId) return currentCoverId;
  return imageIds.find((id) => id !== removingImageId) ?? "";
}

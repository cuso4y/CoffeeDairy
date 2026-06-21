import { PropsWithChildren, createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { CoffeeSnapshot, Checkin, Diary, EntityId, ImageAsset, Product, Review, Shop } from "../types/coffee";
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
  | { type: "deleteDiary"; id: EntityId };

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
    repository.saveSnapshot(data).catch((err) => {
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
      const shop = touch<Shop>({
        id: input.id ?? makeId("shop"),
        name: input.name.trim(),
        address: input.address ?? "",
        city: input.city ?? "未知",
        province: input.province ?? "",
        area: input.area ?? "",
        visits: input.visits ?? 0,
        coverImageId: input.coverImageId ?? fallbackImage,
        imageIds: input.imageIds?.length ? input.imageIds : [input.coverImageId ?? fallbackImage],
        note: input.note ?? "",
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
      const product = touch<Product>({
        id: input.id ?? makeId("product"),
        shopId: input.shopId,
        name: input.name.trim(),
        price: input.price ?? "",
        purchases: input.purchases ?? 0,
        coverImageId: input.coverImageId ?? fallbackImage,
        imageIds: input.imageIds?.length ? input.imageIds : [input.coverImageId ?? fallbackImage],
        tags: input.tags ?? [],
        createdAt: input.createdAt
      });
      dispatch({ type: "upsertProduct", product });
      return product;
    },
    deleteProduct(id) {
      dispatch({ type: "deleteProduct", id });
    },
    saveCheckin(input) {
      const checkin = touch<Checkin>({
        id: input.id ?? makeId("checkin"),
        date: input.date ?? todayKey(),
        time: input.time ?? nowTime(),
        shopId: input.shopId,
        productIds: input.productIds ?? [],
        imageIds: input.imageIds ?? [],
        note: input.note ?? "",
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
      const review = touch<Review>({
        id: input.id ?? makeId("review"),
        name: input.name.trim(),
        brand: input.brand ?? "",
        category: input.category ?? "器具评测",
        channel: input.channel ?? "",
        price: input.price ?? "",
        date: input.date ?? todayKey(),
        coverImageId: input.coverImageId ?? fallbackImage,
        imageIds: input.imageIds?.length ? input.imageIds : [input.coverImageId ?? fallbackImage],
        note: input.note ?? "",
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
      const diary = touch<Diary>({
        id: input.id ?? makeId("diary"),
        date: input.date ?? todayKey(),
        time: input.time ?? nowTime(),
        title: input.title.trim(),
        combo: input.combo ?? "",
        bean: input.bean ?? "",
        gear: input.gear ?? "",
        method: input.method ?? "",
        imageIds: input.imageIds ?? [],
        note: input.note ?? "",
        createdAt: input.createdAt
      });
      dispatch({ type: "upsertDiary", diary });
      return diary;
    },
    deleteDiary(id) {
      dispatch({ type: "deleteDiary", id });
    },
    async reset() {
      const snapshot = await repository.resetSnapshot();
      dispatch({ type: "replace", snapshot });
    }
  }), [data.images]);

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
      return {
        ...state,
        shops: state.shops.filter((row) => row.id !== action.id),
        products: state.products.filter((row) => row.shopId !== action.id),
        checkins: state.checkins.filter((row) => row.shopId !== action.id)
      };
    case "upsertProduct":
      return { ...state, products: upsert(state.products, action.product) };
    case "deleteProduct":
      return {
        ...state,
        products: state.products.filter((row) => row.id !== action.id),
        checkins: state.checkins.map((row) => ({ ...row, productIds: row.productIds.filter((id) => id !== action.id) }))
      };
    case "upsertCheckin":
      return { ...state, checkins: upsert(state.checkins, action.checkin) };
    case "deleteCheckin":
      return { ...state, checkins: state.checkins.filter((row) => row.id !== action.id) };
    case "upsertReview":
      return { ...state, reviews: upsert(state.reviews, action.review) };
    case "deleteReview":
      return { ...state, reviews: state.reviews.filter((row) => row.id !== action.id) };
    case "upsertDiary":
      return { ...state, diaries: upsert(state.diaries, action.diary) };
    case "deleteDiary":
      return { ...state, diaries: state.diaries.filter((row) => row.id !== action.id) };
  }
}

function upsert<T extends { id: string }>(rows: T[], row: T) {
  return rows.some((item) => item.id === row.id) ? rows.map((item) => (item.id === row.id ? row : item)) : [row, ...rows];
}

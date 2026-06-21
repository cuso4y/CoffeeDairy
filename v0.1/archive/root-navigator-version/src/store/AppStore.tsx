import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, PropsWithChildren, useContext, useEffect, useMemo, useReducer, useState } from "react";
import { seedState } from "../data/seed";
import { AppState, CafeCheckin, CafeProduct, CafeShop, HandmadeDiary, HandmadeReview } from "../types";

const STORAGE_KEY = "coffee-dairy/app-state";

type Action =
  | { type: "loaded"; payload: AppState }
  | { type: "saveShop"; payload: CafeShop }
  | { type: "deleteShop"; payload: string }
  | { type: "saveProduct"; payload: CafeProduct }
  | { type: "deleteProduct"; payload: string }
  | { type: "saveCheckin"; payload: CafeCheckin }
  | { type: "deleteCheckin"; payload: string }
  | { type: "saveReview"; payload: HandmadeReview }
  | { type: "deleteReview"; payload: string }
  | { type: "saveDiary"; payload: HandmadeDiary }
  | { type: "deleteDiary"; payload: string };

type AppStoreValue = {
  state: AppState;
  isHydrated: boolean;
  saveShop: (shop: CafeShop) => void;
  deleteShop: (token: string) => void;
  saveProduct: (product: CafeProduct) => void;
  deleteProduct: (token: string) => void;
  saveCheckin: (checkin: CafeCheckin) => void;
  deleteCheckin: (token: string) => void;
  saveReview: (review: HandmadeReview) => void;
  deleteReview: (token: string) => void;
  saveDiary: (diary: HandmadeDiary) => void;
  deleteDiary: (token: string) => void;
};

function upsert<T extends { token: string }>(items: T[], incoming: T) {
  const next = items.filter((item) => item.token !== incoming.token);
  next.push(incoming);
  return next;
}

function normalizeState(incoming: AppState): AppState {
  return {
    ...incoming,
    shops: incoming.shops.map((shop) => ({ ...shop, manualGallery: shop.manualGallery || [] })),
    products: incoming.products.map((product) => ({
      ...product,
      tags: product.tags || [],
      manualGallery: product.manualGallery || []
    })),
    checkins: incoming.checkins.map((checkin) => ({
      ...checkin,
      productTokens: checkin.productTokens || [],
      images: checkin.images || []
    })),
    reviews: incoming.reviews.map((review) => ({ ...review, gallery: review.gallery || [] })),
    diaries: incoming.diaries.map((diary) => ({ ...diary, images: diary.images || [], parameters: diary.parameters || [] }))
  };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "loaded":
      return normalizeState(action.payload);
    case "saveShop":
      return { ...state, shops: upsert(state.shops, action.payload) };
    case "deleteShop": {
      const removedProductTokens = state.products.filter((product) => product.shopToken === action.payload).map((product) => product.token);
      return {
        ...state,
        shops: state.shops.filter((shop) => shop.token !== action.payload),
        products: state.products.filter((product) => product.shopToken !== action.payload),
        checkins: state.checkins.map((checkin) => ({
          ...checkin,
          shopToken: checkin.shopToken === action.payload ? undefined : checkin.shopToken,
          shopSnapshotName: checkin.shopToken === action.payload ? "已删除店铺" : checkin.shopSnapshotName,
          productTokens: checkin.productTokens.filter((token) => !removedProductTokens.includes(token))
        }))
      };
    }
    case "saveProduct":
      return { ...state, products: upsert(state.products, action.payload) };
    case "deleteProduct":
      return {
        ...state,
        products: state.products.filter((product) => product.token !== action.payload),
        checkins: state.checkins.map((checkin) => ({
          ...checkin,
          productTokens: checkin.productTokens.filter((token) => token !== action.payload),
          images: checkin.images.map((image) => ({
            ...image,
            linkedProductToken: image.linkedProductToken === action.payload ? undefined : image.linkedProductToken
          }))
        }))
      };
    case "saveCheckin":
      return { ...state, checkins: upsert(state.checkins, action.payload) };
    case "deleteCheckin":
      return { ...state, checkins: state.checkins.filter((checkin) => checkin.token !== action.payload) };
    case "saveReview":
      return { ...state, reviews: upsert(state.reviews, action.payload) };
    case "deleteReview":
      return {
        ...state,
        reviews: state.reviews.filter((review) => review.token !== action.payload),
        diaries: state.diaries.map((diary) => ({
          ...diary,
          reviewTokens: diary.reviewTokens.filter((token) => token !== action.payload),
          beanToken: diary.beanToken === action.payload ? undefined : diary.beanToken,
          gearToken: diary.gearToken === action.payload ? undefined : diary.gearToken
        }))
      };
    case "saveDiary":
      return { ...state, diaries: upsert(state.diaries, action.payload) };
    case "deleteDiary":
      return { ...state, diaries: state.diaries.filter((diary) => diary.token !== action.payload) };
    default:
      return state;
  }
}

const AppStoreContext = createContext<AppStoreValue | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(reducer, seedState);
  const [isHydrated, setHydrated] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          dispatch({ type: "loaded", payload: JSON.parse(raw) as AppState });
        }
      })
      .finally(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (isHydrated) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }, [isHydrated, state]);

  const value = useMemo<AppStoreValue>(
    () => ({
      state,
      isHydrated,
      saveShop: (payload) => dispatch({ type: "saveShop", payload }),
      deleteShop: (payload) => dispatch({ type: "deleteShop", payload }),
      saveProduct: (payload) => dispatch({ type: "saveProduct", payload }),
      deleteProduct: (payload) => dispatch({ type: "deleteProduct", payload }),
      saveCheckin: (payload) => dispatch({ type: "saveCheckin", payload }),
      deleteCheckin: (payload) => dispatch({ type: "deleteCheckin", payload }),
      saveReview: (payload) => dispatch({ type: "saveReview", payload }),
      deleteReview: (payload) => dispatch({ type: "deleteReview", payload }),
      saveDiary: (payload) => dispatch({ type: "saveDiary", payload }),
      deleteDiary: (payload) => dispatch({ type: "deleteDiary", payload })
    }),
    [isHydrated, state]
  );

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const context = useContext(AppStoreContext);
  if (!context) {
    throw new Error("useAppStore must be used within AppProvider");
  }
  return context;
}

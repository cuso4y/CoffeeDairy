import { CoffeeSnapshot } from "../types/coffee";
import { seedSnapshot } from "./seed";

export const SCHEMA_VERSION = 1;

export function normalizeSnapshot(input: Partial<CoffeeSnapshot> | null | undefined): CoffeeSnapshot {
  if (!input) return seedSnapshot;

  return {
    schemaVersion: 1,
    images: input.images?.length ? input.images : seedSnapshot.images,
    shops: input.shops?.length ? input.shops : seedSnapshot.shops,
    products: input.products ?? seedSnapshot.products,
    checkins: input.checkins ?? seedSnapshot.checkins,
    reviews: input.reviews ?? seedSnapshot.reviews,
    diaries: input.diaries ?? seedSnapshot.diaries
  };
}

export function migrateSnapshot(raw: unknown): CoffeeSnapshot {
  if (!raw || typeof raw !== "object") return seedSnapshot;
  const snapshot = raw as Partial<CoffeeSnapshot>;
  return normalizeSnapshot(snapshot);
}

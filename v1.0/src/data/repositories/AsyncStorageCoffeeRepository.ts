import AsyncStorage from "@react-native-async-storage/async-storage";
import { CoffeeSnapshot } from "../../types/coffee";
import { migrateSnapshot } from "../schema";
import { seedSnapshot } from "../seed";
import { CoffeeRepository } from "./CoffeeRepository";

const STORAGE_KEY = "coffee-dairy.v1.snapshot";

export class AsyncStorageCoffeeRepository implements CoffeeRepository {
  async loadSnapshot(): Promise<CoffeeSnapshot> {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return seedSnapshot;
    return migrateSnapshot(JSON.parse(raw));
  }

  async saveSnapshot(snapshot: CoffeeSnapshot): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  }

  async resetSnapshot(): Promise<CoffeeSnapshot> {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return seedSnapshot;
  }
}

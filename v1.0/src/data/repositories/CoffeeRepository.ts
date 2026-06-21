import { CoffeeSnapshot } from "../../types/coffee";

export interface CoffeeRepository {
  loadSnapshot(): Promise<CoffeeSnapshot>;
  saveSnapshot(snapshot: CoffeeSnapshot): Promise<void>;
  resetSnapshot(): Promise<CoffeeSnapshot>;
}

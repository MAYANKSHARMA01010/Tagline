import type { Cart } from "../data/meals";
export type Tab = "meals" | "table" | "pickup";
export type Order = {
  cart: Cart;
  joined: boolean;
  pickup: string;
  stage: number;
  placedAt: number;
};

"use client";
import { useShopCheckout } from "./useShopCheckout";
import { useShopPayments } from "./useShopPayments";
import { useShopState } from "./useShopState";

export function useShopController() {
  const state = useShopState();
  const payments = useShopPayments({ ...state });
  const checkout = useShopCheckout({ ...state, ...payments });
  return { ...state, ...payments, ...checkout };
}

import { supabase } from "@/integrations/supabase/client";

export type CartItem = {
  id: string;
  name: string;
  price: number;
  image?: string;
  qty: number;
};

const CART_KEY = "hearify_cart";
const USER_KEY = "hearify_user";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}
export function setCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart:update"));
}
export function addToCart(item: Omit<CartItem, "qty">, qty = 1) {
  const cart = getCart();
  const existing = cart.find((c) => c.id === item.id);
  if (existing) existing.qty += qty;
  else cart.push({ ...item, qty });
  setCart(cart);
}
export function clearCart() {
  setCart([]);
}

export type ShopUser = { id: string; name: string; email: string; phone: string; avatar_url?: string | null };

export function getShopUser(): ShopUser | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
}
export function setShopUser(u: ShopUser | null) {
  if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
  else localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("user:update"));
}

export function publicUrl(path: string): string {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return supabase.storage.from("shop-media").getPublicUrl(path).data.publicUrl;
}
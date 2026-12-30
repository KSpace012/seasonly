export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore
  }
}

export const STORAGE_KEYS = {
  CART: 'seasonly_cart_v1',
  COUPON: 'seasonly_coupon_v1',
  WISHLIST: 'seasonly_wishlist_v1',
  PRODUCTS: 'seasonly_products_v1',
  CATEGORIES: 'seasonly_categories_v1',
  ORDERS: 'seasonly_orders_v1',
  USERS: 'seasonly_users_v1',
  ACTIVE_USER: 'seasonly_active_user_v1',
  ADMIN_SESSION: 'seasonly_admin_session_v1',
  NEWSLETTER: 'seasonly_newsletter_v1',
} as const;

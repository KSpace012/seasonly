import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { COUPONS } from '../data/coupons';
import { calculateShipping, getEffectivePrice } from '../lib/format';
import { readStorage, STORAGE_KEYS, writeStorage } from '../lib/storage';
import type { CartItem, ClothingSize, Coupon, Product, ProductColor } from '../types';

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  appliedCoupon: Coupon | null;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (product: Product, size: ClothingSize, color: ProductColor, quantity?: number) => void;
  removeItem: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function computeCouponDiscount(coupon: Coupon | null, items: CartItem[], subtotal: number): number {
  if (!coupon || !coupon.active || subtotal < coupon.minOrder) return 0;

  if (coupon.seasonRestriction) {
    const eligibleSubtotal = items
      .filter((i) => i.seasonSlug === coupon.seasonRestriction)
      .reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    if (eligibleSubtotal <= 0) return 0;
    const raw = coupon.type === 'flat' ? coupon.value : Math.round((subtotal * coupon.value) / 100);
    return Math.min(raw, coupon.maxDiscount ?? raw, subtotal);
  }

  const raw = coupon.type === 'flat' ? coupon.value : Math.round((subtotal * coupon.value) / 100);
  return Math.min(raw, coupon.maxDiscount ?? raw, subtotal);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.CART, [])
  );
  const [couponCode, setCouponCode] = useState<string | null>(() =>
    readStorage<string | null>(STORAGE_KEYS.COUPON, null)
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CART, items);
  }, [items]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.COUPON, couponCode);
  }, [couponCode]);

  const appliedCoupon = useMemo(() => {
    if (!couponCode) return null;
    return COUPONS.find((c) => c.code.toUpperCase() === couponCode.toUpperCase()) ?? null;
  }, [couponCode]);

  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    [items]
  );
  const discount = useMemo(
    () => computeCouponDiscount(appliedCoupon, items, subtotal),
    [appliedCoupon, items, subtotal]
  );
  const shipping = useMemo(() => calculateShipping(Math.max(0, subtotal - discount)), [subtotal, discount]);
  const total = useMemo(() => Math.max(0, subtotal - discount + shipping), [subtotal, discount, shipping]);

  const addItem = useCallback(
    (product: Product, size: ClothingSize, color: ProductColor, quantity = 1) => {
      const key = `${product.id}__${size}__${color.name}`;
      const unitPrice = getEffectivePrice(product);
      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) =>
            i.key === key
              ? { ...i, quantity: Math.min(i.quantity + quantity, Math.max(1, product.stock)) }
              : i
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            slug: product.slug,
            image: product.images[0] || `/images/season-${product.seasonSlug}.jpg`,
            seasonSlug: product.seasonSlug,
            categorySlug: product.categorySlug,
            size,
            color,
            unitPrice,
            originalPrice: product.price,
            quantity: Math.min(quantity, Math.max(1, product.stock)),
            maxStock: Math.max(1, product.stock),
          },
        ];
      });
    },
    []
  );

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.key !== key));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(quantity, i.maxStock) } : i))
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setCouponCode(null);
  }, []);

  const applyCoupon = useCallback(
    (rawCode: string): { ok: boolean; message: string } => {
      const clean = rawCode.trim().toUpperCase();
      if (!clean) return { ok: false, message: 'Enter a promo code.' };
      const found = COUPONS.find((c) => c.code === clean && c.active);
      if (!found) {
        return { ok: false, message: `Code "${clean}" is invalid or expired.` };
      }
      if (subtotal < found.minOrder) {
        return {
          ok: false,
          message: `Minimum order of ₹${found.minOrder.toLocaleString('en-IN')} required for ${found.code}.`,
        };
      }
      if (found.seasonRestriction) {
        const hasSeason = items.some((i) => i.seasonSlug === found.seasonRestriction);
        if (!hasSeason) {
          return {
            ok: false,
            message: `${found.code} applies when your bag includes a ${found.seasonRestriction} item.`,
          };
        }
      }
      setCouponCode(found.code);
      return { ok: true, message: `${found.code} applied — ${found.title}!` };
    },
    [items, subtotal]
  );

  const removeCoupon = useCallback(() => {
    setCouponCode(null);
  }, []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalCount,
      subtotal,
      shipping,
      discount,
      total,
      appliedCoupon,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      applyCoupon,
      removeCoupon,
    }),
    [
      items,
      totalCount,
      subtotal,
      shipping,
      discount,
      total,
      appliedCoupon,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      applyCoupon,
      removeCoupon,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}

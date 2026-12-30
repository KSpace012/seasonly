import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { INITIAL_CATEGORIES } from '../data/seasons';
import { INITIAL_PRODUCTS } from '../data/products';
import { SEED_ORDERS } from '../data/seedOrders';
import { readStorage, STORAGE_KEYS, writeStorage } from '../lib/storage';
import { slugify } from '../lib/format';
import type { Category, Order, OrderStatus, Product, SeasonSlug } from '../types';

interface StoreContextValue {
  products: Product[];
  categories: Category[];
  orders: Order[];
  getProductBySlug: (slug: string) => Product | undefined;
  getProductById: (id: string) => Product | undefined;
  addProduct: (product: Omit<Product, 'id' | 'slug' | 'createdAt' | 'reviewCount' | 'rating' | 'reviews'>) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  addCategory: (seasonSlug: SeasonSlug, name: string, description: string, image?: string) => Category;
  updateCategory: (id: string, patch: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  createOrder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage<Product[]>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)
  );
  const [categories, setCategories] = useState<Category[]>(() =>
    readStorage<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.ORDERS, SEED_ORDERS)
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PRODUCTS, products);
  }, [products]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.CATEGORIES, categories);
  }, [categories]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  const getProductBySlug = useCallback(
    (slug: string) => products.find((p) => p.slug === slug),
    [products]
  );

  const getProductById = useCallback(
    (id: string) => products.find((p) => p.id === id),
    [products]
  );

  const addProduct = useCallback(
    (input: Omit<Product, 'id' | 'slug' | 'createdAt' | 'reviewCount' | 'rating' | 'reviews'>) => {
      const id = `prd-${Date.now()}`;
      const baseSlug = slugify(input.name) || id;
      const newProduct: Product = {
        ...input,
        id,
        slug: products.some((p) => p.slug === baseSlug) ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug,
        createdAt: new Date().toISOString(),
        rating: 4.7,
        reviewCount: 0,
        reviews: [],
      };
      setProducts((prev) => [newProduct, ...prev]);
      return newProduct;
    },
    [products]
  );

  const updateProduct = useCallback((id: string, patch: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const addCategory = useCallback(
    (seasonSlug: SeasonSlug, name: string, description: string, image?: string) => {
      const cat: Category = {
        id: `cat-${Date.now()}`,
        seasonSlug,
        slug: slugify(name),
        name: name.trim(),
        description: description.trim() || `Curated ${name} crafted for the ${seasonSlug} season.`,
        image:
          image?.trim() ||
          `/images/season-${seasonSlug}.jpg`,
      };
      setCategories((prev) => [...prev, cat]);
      return cat;
    },
    []
  );

  const updateCategory = useCallback((id: string, patch: Partial<Category>) => {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const deleteCategory = useCallback((id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const createOrder = useCallback((order: Order) => {
    setOrders((prev) => [order, ...prev]);
    // Decrement product stock locally for realistic inventory tracking
    setProducts((prev) =>
      prev.map((product) => {
        const orderedQty = order.items
          .filter((item) => item.productId === product.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (orderedQty <= 0) return product;
        return {
          ...product,
          stock: Math.max(0, product.stock - orderedQty),
        };
      })
    );
  }, []);

  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  }, []);

  const resetDemoData = useCallback(() => {
    setProducts(INITIAL_PRODUCTS);
    setCategories(INITIAL_CATEGORIES);
    setOrders(SEED_ORDERS);
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      products,
      categories,
      orders,
      getProductBySlug,
      getProductById,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      createOrder,
      updateOrderStatus,
      resetDemoData,
    }),
    [
      products,
      categories,
      orders,
      getProductBySlug,
      getProductById,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      updateCategory,
      deleteCategory,
      createOrder,
      updateOrderStatus,
      resetDemoData,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

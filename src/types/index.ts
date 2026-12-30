export type SeasonSlug = 'summer' | 'winter' | 'rainy';

export type Gender = 'Men' | 'Women' | 'Unisex';

export type ClothingSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'UPI' | 'CARD' | 'COD';

export interface Season {
  id: string;
  slug: SeasonSlug;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  themeLabel: string;
  accentHex: string;
  bgTintHex: string;
  heroImage: string;
  cardImage: string;
  highlights: string[];
  fabricFocus: string;
}

export interface Category {
  id: string;
  seasonSlug: SeasonSlug;
  slug: string;
  name: string;
  description: string;
  image: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface ProductSpecification {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  brand: string;
  seasonSlug: SeasonSlug;
  categorySlug: string;
  gender: Gender;
  description: string;
  shortDescription: string;
  price: number; // Original MRP in INR
  discountPrice?: number; // Selling price in INR if discounted
  images: string[];
  sizes: ClothingSize[];
  colors: ProductColor[];
  stock: number;
  rating: number;
  reviewCount: number;
  isTrending?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isDemoData: boolean;
  specifications: ProductSpecification[];
  reviews: ProductReview[];
  createdAt: string;
  fabricTag: string;
  careNote: string;
}

export interface CartItem {
  key: string; // `${productId}__${size}__${colorName}`
  productId: string;
  name: string;
  slug: string;
  image: string;
  seasonSlug: SeasonSlug;
  categorySlug: string;
  size: ClothingSize;
  color: ProductColor;
  unitPrice: number;
  originalPrice: number;
  quantity: number;
  maxStock: number;
}

export interface Coupon {
  code: string;
  title: string;
  description: string;
  type: 'percent' | 'flat';
  value: number;
  minOrder: number;
  maxDiscount?: number;
  seasonRestriction?: SeasonSlug;
  active: boolean;
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  mobile: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault?: boolean;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  role: 'customer' | 'admin';
  addresses: SavedAddress[];
  createdAt: string;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  image: string;
  size: ClothingSize;
  colorName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customer: {
    fullName: string;
    mobile: string;
    email: string;
    address: string;
    city: string;
    state: string;
    pinCode: string;
  };
  items: OrderItemSnapshot[];
  subtotal: number;
  shipping: number;
  discount: number;
  couponCode?: string;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Demo Pending (Razorpay Ready)' | 'COD Scheduled' | 'Demo Verified';
  status: OrderStatus;
  createdAt: string;
  estimatedDelivery: string;
  isDemoOrder?: boolean;
}

export interface SortOption {
  value:
    | 'recommended'
    | 'newest'
    | 'price-asc'
    | 'price-desc'
    | 'best-selling'
    | 'top-rated';
  label: string;
}

export interface ProductFilters {
  genders: Gender[];
  minPrice: number | '';
  maxPrice: number | '';
  sizes: ClothingSize[];
  colors: string[];
  availability: 'all' | 'in-stock' | 'out-of-stock';
}

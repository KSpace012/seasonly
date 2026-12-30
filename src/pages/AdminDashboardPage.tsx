import { useMemo, useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  BarChart3,
  Package,
  Layers,
  ShoppingCart,
  LogOut,
  Plus,
  Trash2,
  Edit3,
  AlertTriangle,
  RotateCcw,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatDate, formatINR, getEffectivePrice } from '../lib/format';
import type {
  ClothingSize,
  Gender,
  OrderStatus,
  Product,
  SeasonSlug,
} from '../types';
import { SeoMeta } from '../components/ui/SeoMeta';

type AdminTab = 'analytics' | 'products' | 'categories' | 'orders';

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const ALL_SIZES: ClothingSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export function AdminDashboardPage() {
  const { isAdminAuthenticated, logoutAdmin, allDemoCustomers } = useAuth();
  const {
    products,
    categories,
    orders,
    addProduct,
    updateProduct,
    deleteProduct,
    addCategory,
    deleteCategory,
    updateOrderStatus,
    resetDemoData,
  } = useStore();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('analytics');
  const [seasonFilter, setSeasonFilter] = useState<'all' | SeasonSlug>('all');

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pBrand, setPBrand] = useState('SEASONLY Core');
  const [pSeason, setPSeason] = useState<SeasonSlug>('summer');
  const [pCategory, setPCategory] = useState('t-shirts');
  const [pGender, setPGender] = useState<Gender>('Unisex');
  const [pPrice, setPPrice] = useState('1999');
  const [pDiscount, setPDiscount] = useState('1499');
  const [pStock, setPStock] = useState('20');
  const [pImages, setPImages] = useState('/images/prod-summer-tshirt.jpg');
  const [pSizes, setPSizes] = useState<ClothingSize[]>(['S', 'M', 'L', 'XL']);
  const [pColorsText, setPColorsText] = useState('Black:#171717, Beige:#D6C2A5');
  const [pDesc, setPDesc] = useState('');

  // Category form
  const [catSeason, setCatSeason] = useState<SeasonSlug>('summer');
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Analytics calculations
  const totalSales = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  const lowStockProducts = useMemo(
    () => products.filter((p) => p.stock <= 6).sort((a, b) => a.stock - b.stock),
    [products]
  );

  const bestSellers = useMemo(
    () =>
      [...products]
        .filter((p) => p.isBestSeller)
        .sort((a, b) => b.reviewCount - a.reviewCount)
        .slice(0, 6),
    [products]
  );

  if (!isAdminAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const filteredProducts =
    seasonFilter === 'all'
      ? products
      : products.filter((p) => p.seasonSlug === seasonFilter);

  const openNewProductModal = () => {
    setEditingProductId(null);
    setPName('');
    setPBrand('SEASONLY Core');
    setPSeason('summer');
    setPCategory(categories.find((c) => c.seasonSlug === 'summer')?.slug ?? 't-shirts');
    setPGender('Unisex');
    setPPrice('2499');
    setPDiscount('1899');
    setPStock('20');
    setPImages('/images/prod-summer-shirt.jpg');
    setPSizes(['S', 'M', 'L', 'XL']);
    setPColorsText('Black:#171717, Warm White:#FAF9F6');
    setPDesc('');
    setProductModalOpen(true);
  };

  const openEditProductModal = (p: Product) => {
    setEditingProductId(p.id);
    setPName(p.name);
    setPBrand(p.brand);
    setPSeason(p.seasonSlug);
    setPCategory(p.categorySlug);
    setPGender(p.gender);
    setPPrice(String(p.price));
    setPDiscount(p.discountPrice ? String(p.discountPrice) : '');
    setPStock(String(p.stock));
    setPImages(p.images.join(', '));
    setPSizes(p.sizes);
    setPColorsText(p.colors.map((c) => `${c.name}:${c.hex}`).join(', '));
    setPDesc(p.description);
    setProductModalOpen(true);
  };

  const handleSaveProduct = (e: FormEvent) => {
    e.preventDefault();
    if (!pName.trim()) {
      showToast('Product name is required.', 'error');
      return;
    }
    const parsedImages = pImages
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const parsedColors = pColorsText
      .split(',')
      .map((entry) => {
        const [n, h] = entry.split(':').map((x) => x.trim());
        if (!n) return null;
        return { name: n, hex: h || '#171717' };
      })
      .filter((c): c is { name: string; hex: string } => Boolean(c));

    const payload = {
      sku: `SSN-${pSeason.slice(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`,
      name: pName.trim(),
      brand: pBrand.trim() || 'SEASONLY Core',
      seasonSlug: pSeason,
      categorySlug: pCategory,
      gender: pGender,
      shortDescription: pDesc.trim().slice(0, 120) || 'Crafted seasonal essential.',
      description: pDesc.trim() || 'Minimalist seasonal garment designed for comfort and durability.',
      price: Math.max(1, Number(pPrice) || 1999),
      discountPrice: pDiscount.trim() ? Number(pDiscount) : undefined,
      images: parsedImages.length > 0 ? parsedImages : [`/images/season-${pSeason}.jpg`],
      sizes: pSizes.length > 0 ? pSizes : (['M', 'L'] as ClothingSize[]),
      colors: parsedColors.length > 0 ? parsedColors : [{ name: 'Black', hex: '#171717' }],
      stock: Math.max(0, Number(pStock) || 0),
      isTrending: false,
      isNewArrival: true,
      isBestSeller: false,
      isDemoData: true,
      fabricTag: `${pSeason.charAt(0).toUpperCase() + pSeason.slice(1)} Collection Fabric`,
      careNote: 'Gentle cold wash. Dry in shade.',
      specifications: [
        { label: 'Season', value: pSeason.toUpperCase() },
        { label: 'Gender', value: pGender },
      ],
    };

    if (editingProductId) {
      updateProduct(editingProductId, payload);
      showToast(`Updated "${payload.name}".`);
    } else {
      addProduct(payload);
      showToast(`Added "${payload.name}" to catalog.`);
    }
    setProductModalOpen(false);
  };

  const handleAddCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    addCategory(catSeason, catName, catDesc);
    setCatName('');
    setCatDesc('');
    showToast(`Added category "${catName}" under ${catSeason}.`);
  };

  const toggleSizeOption = (s: ClothingSize) => {
    setPSizes((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));
  };

  return (
    <div className="min-h-screen bg-[#F4F3EF]">
      <SeoMeta title="Admin Dashboard" />

      {/* Top Admin Bar */}
      <div className="border-b border-[#2A2A2A] bg-[#171717] text-[#FAF9F6]">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-10">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#D6C2A5]">
              SEASONLY · Admin Console (Local Demo)
            </p>
            <h1 className="font-[Manrope] text-xl font-bold text-[#FAF9F6]">
              Store Operations &amp; Analytics
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                showToast('Demo catalog & orders reset to defaults.', 'info');
              }}
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#383838] px-3 py-2 text-xs text-[#D6D3CD] hover:border-[#D6C2A5] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
            </button>
            <Link
              to="/"
              className="rounded-sm border border-[#383838] px-3 py-2 text-xs text-[#D6D3CD] hover:text-white"
            >
              View Storefront
            </Link>
            <button
              type="button"
              onClick={logoutAdmin}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#D6C2A5] px-3.5 py-2 text-xs font-semibold text-[#171717]"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-[#E2DFD9] bg-white">
        <div className="mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-4 sm:px-6 lg:px-10 no-scrollbar">
          {[
            { id: 'analytics' as AdminTab, label: 'Analytics', icon: BarChart3 },
            { id: 'products' as AdminTab, label: `Products (${products.length})`, icon: Package },
            { id: 'categories' as AdminTab, label: `Categories (${categories.length})`, icon: Layers },
            { id: 'orders' as AdminTab, label: `Orders (${orders.length})`, icon: ShoppingCart },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                  tab === item.id
                    ? 'border-[#171717] text-[#171717]'
                    : 'border-transparent text-[#6E6C67] hover:text-[#171717]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-10">
        {/* ANALYTICS */}
        {tab === 'analytics' && (
          <div className="space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Sales (Demo)', value: formatINR(totalSales), note: 'Excludes cancelled orders' },
                { label: 'Total Orders', value: String(orders.length), note: `${orders.filter((o) => o.status === 'Delivered').length} delivered` },
                { label: 'Total Customers', value: String(Math.max(allDemoCustomers.length, new Set(orders.map((o) => o.customer.email)).size)), note: 'Unique customer profiles' },
                { label: 'Low Stock Alerts', value: String(lowStockProducts.length), note: 'Items with ≤ 6 units' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-sm border border-[#E2DFD9] bg-white p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#6E6C67]">
                    {stat.label}
                  </p>
                  <p className="mt-2 font-[Manrope] text-3xl font-bold text-[#171717]">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-[#8E8C86]">{stat.note}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Recent Orders */}
              <div className="rounded-sm border border-[#E2DFD9] bg-white p-5 lg:col-span-7">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#171717]">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('orders')}
                    className="text-xs font-medium text-[#171717] underline underline-offset-4"
                  >
                    Manage all
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#EEEEEC] text-[#6E6C67]">
                      <tr>
                        <th className="py-2 pr-3">Order</th>
                        <th className="py-2 pr-3">Customer</th>
                        <th className="py-2 pr-3">Total</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEEEEC]">
                      {orders.slice(0, 6).map((o) => (
                        <tr key={o.id}>
                          <td className="py-2.5 pr-3 font-semibold text-[#171717]">{o.orderNumber}</td>
                          <td className="py-2.5 pr-3 text-[#303030]">{o.customer.fullName}</td>
                          <td className="py-2.5 pr-3 font-medium text-[#171717]">{formatINR(o.total)}</td>
                          <td className="py-2.5">
                            <span className="rounded-full bg-[#EDE4D6] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#171717]">
                              {o.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Low Stock */}
              <div className="rounded-sm border border-[#E2DFD9] bg-white p-5 lg:col-span-5">
                <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.14em] text-[#171717]">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  Low-Stock Products
                </h2>
                <ul className="divide-y divide-[#EEEEEC]">
                  {lowStockProducts.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={p.images[0]} alt={p.name} className="h-10 w-8 rounded-sm object-cover" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#171717]">{p.name}</p>
                          <p className="capitalize text-[#6E6C67]">{p.seasonSlug}</p>
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-sm px-2 py-0.5 font-semibold ${p.stock === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>
                        {p.stock === 0 ? 'Out' : `${p.stock} left`}
                      </span>
                    </li>
                  ))}
                  {lowStockProducts.length === 0 && (
                    <li className="py-4 text-xs text-[#6E6C67]">All items are well stocked.</li>
                  )}
                </ul>
              </div>
            </div>

            {/* Best Sellers */}
            <div className="rounded-sm border border-[#E2DFD9] bg-white p-5">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-[0.14em] text-[#171717]">
                Best-Selling Products
              </h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {bestSellers.map((p) => (
                  <div key={p.id} className="text-xs">
                    <img src={p.images[0]} alt={p.name} className="aspect-[3/4] w-full rounded-sm object-cover" />
                    <p className="mt-2 truncate font-semibold text-[#171717]">{p.name}</p>
                    <p className="text-[#6E6C67]">{formatINR(getEffectivePrice(p))} · {p.reviewCount} revs</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {(['all', 'summer', 'winter', 'rainy'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSeasonFilter(s)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize ${
                      seasonFilter === s
                        ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
                        : 'border-[#DDDAD3] bg-white text-[#303030]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={openNewProductModal}
                className="inline-flex items-center gap-2 rounded-sm bg-[#171717] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]"
              >
                <Plus className="h-4 w-4" /> Add Product
              </button>
            </div>

            <div className="overflow-x-auto rounded-sm border border-[#E2DFD9] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#E2DFD9] bg-[#F8F7F4] text-[#6E6C67]">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Season / Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEEEEC]">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FAF9F6]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.images[0]} alt={p.name} className="h-12 w-9 rounded-sm object-cover" />
                          <div>
                            <p className="font-semibold text-[#171717]">{p.name}</p>
                            <p className="text-[11px] text-[#8E8C86]">
                              {p.gender} · {p.isDemoData ? 'Demo Item' : 'Live'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 capitalize text-[#303030]">
                        {p.seasonSlug} / {p.categorySlug}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-semibold text-[#171717]">{formatINR(getEffectivePrice(p))}</span>
                        {p.discountPrice && (
                          <span className="ml-1.5 text-[#8E8C86] line-through">{formatINR(p.price)}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`font-semibold ${p.stock <= 6 ? 'text-red-600' : 'text-emerald-700'}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEditProductModal(p)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#DDDAD3] hover:border-[#171717]"
                            aria-label="Edit"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteProduct(p.id);
                              showToast(`Deleted "${p.name}".`, 'info');
                            }}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#DDDAD3] text-red-600 hover:border-red-600"
                            aria-label="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CATEGORIES */}
        {tab === 'categories' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <form
                onSubmit={handleAddCategory}
                className="rounded-sm border border-[#E2DFD9] bg-white p-5 space-y-3"
              >
                <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#171717]">
                  Add Category
                </h2>
                <select
                  value={catSeason}
                  onChange={(e) => setCatSeason(e.target.value as SeasonSlug)}
                  className="w-full rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm"
                >
                  <option value="summer">Summer</option>
                  <option value="winter">Winter</option>
                  <option value="rainy">Rainy</option>
                </select>
                <input
                  type="text"
                  placeholder="Category Name"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm"
                />
                <textarea
                  rows={2}
                  placeholder="Short description"
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-sm bg-[#171717] py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]"
                >
                  Create Category
                </button>
              </form>
            </div>

            <div className="space-y-6 lg:col-span-8">
              {(['summer', 'winter', 'rainy'] as SeasonSlug[]).map((season) => {
                const cats = categories.filter((c) => c.seasonSlug === season);
                return (
                  <div key={season} className="rounded-sm border border-[#E2DFD9] bg-white p-5">
                    <h3 className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#171717]">
                      {season} Categories ({cats.length})
                    </h3>
                    <div className="divide-y divide-[#EEEEEC]">
                      {cats.map((c) => (
                        <div key={c.id} className="flex items-center justify-between py-2.5 text-sm">
                          <div>
                            <p className="font-medium text-[#171717]">{c.name}</p>
                            <p className="text-xs text-[#6E6C67]">{c.description}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              deleteCategory(c.id);
                              showToast(`Removed category "${c.name}".`, 'info');
                            }}
                            className="text-xs text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="rounded-sm border border-[#E2DFD9] bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEEEEC] pb-3">
                  <div>
                    <p className="text-sm font-bold text-[#171717]">
                      {order.orderNumber} · {formatINR(order.total)}
                    </p>
                    <p className="text-xs text-[#6E6C67]">
                      {formatDate(order.createdAt)} · {order.paymentMethod} · {order.paymentStatus}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#6E6C67]">Status:</label>
                    <select
                      value={order.status}
                      onChange={(e) => {
                        updateOrderStatus(order.id, e.target.value as OrderStatus);
                        showToast(`Order ${order.orderNumber} updated to ${e.target.value}.`);
                      }}
                      className="rounded-sm border border-[#DDDAD3] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#171717]"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <p className="font-semibold text-[#171717]">Customer</p>
                    <p className="text-[#303030]">{order.customer.fullName} (+91 {order.customer.mobile})</p>
                    <p className="text-[#6E6C67]">{order.customer.email}</p>
                    <p className="text-[#6E6C67]">
                      {order.customer.address}, {order.customer.city}, {order.customer.state} – {order.customer.pinCode}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-[#171717]">Items</p>
                    {order.items.map((item, i) => (
                      <p key={i} className="text-[#303030]">
                        {item.quantity} × {item.name} ({item.size}, {item.colorName}) — {formatINR(item.unitPrice * item.quantity)}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#171717]/55" onClick={() => setProductModalOpen(false)} />
          <form
            onSubmit={handleSaveProduct}
            className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-sm bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-3">
              <h2 className="text-lg font-semibold text-[#171717]">
                {editingProductId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button type="button" onClick={() => setProductModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">Product Name *</label>
                <input type="text" value={pName} onChange={(e) => setPName(e.target.value)} className="w-full rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Season</label>
                <select
                  value={pSeason}
                  onChange={(e) => {
                    const next = e.target.value as SeasonSlug;
                    setPSeason(next);
                    const first = categories.find((c) => c.seasonSlug === next);
                    if (first) setPCategory(first.slug);
                  }}
                  className="w-full rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm"
                >
                  <option value="summer">Summer</option>
                  <option value="winter">Winter</option>
                  <option value="rainy">Rainy</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Category</label>
                <select
                  value={pCategory}
                  onChange={(e) => setPCategory(e.target.value)}
                  className="w-full rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm"
                >
                  {categories
                    .filter((c) => c.seasonSlug === pSeason)
                    .map((c) => (
                      <option key={c.id} value={c.slug}>{c.name}</option>
                    ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Gender</label>
                <select value={pGender} onChange={(e) => setPGender(e.target.value as Gender)} className="w-full rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm">
                  <option value="Unisex">Unisex</option>
                  <option value="Men">Men</option>
                  <option value="Women">Women</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Stock Quantity</label>
                <input type="number" min={0} value={pStock} onChange={(e) => setPStock(e.target.value)} className="w-full rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Original Price (₹)</label>
                <input type="number" min={1} value={pPrice} onChange={(e) => setPPrice(e.target.value)} className="w-full rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Discount Price (₹, optional)</label>
                <input type="number" min={0} value={pDiscount} onChange={(e) => setPDiscount(e.target.value)} className="w-full rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">Image URLs (comma-separated)</label>
                <input type="text" value={pImages} onChange={(e) => setPImages(e.target.value)} className="w-full rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">Colors (`Name:#Hex`, comma-separated)</label>
                <input type="text" value={pColorsText} onChange={(e) => setPColorsText(e.target.value)} className="w-full rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">Sizes</label>
                <div className="flex flex-wrap gap-2">
                  {ALL_SIZES.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => toggleSizeOption(s)}
                      className={`rounded-sm border px-3 py-1 text-xs font-medium ${
                        pSizes.includes(s) ? 'border-[#171717] bg-[#171717] text-white' : 'border-[#DDDAD3]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">Description</label>
                <textarea rows={3} value={pDesc} onChange={(e) => setPDesc(e.target.value)} className="w-full rounded-sm border border-[#DDDAD3] px-3 py-2 text-sm" />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setProductModalOpen(false)} className="rounded-sm border border-[#DDDAD3] px-4 py-2 text-xs font-semibold">
                Cancel
              </button>
              <button type="submit" className="rounded-sm bg-[#171717] px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white">
                {editingProductId ? 'Save Changes' : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

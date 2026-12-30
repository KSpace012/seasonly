import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SlidersHorizontal, X, RotateCcw } from 'lucide-react';
import { getCategoriesBySeason, getSeasonBySlug } from '../data/seasons';
import { useStore } from '../context/StoreContext';
import { getEffectivePrice } from '../lib/format';
import type { ClothingSize, Gender, ProductFilters, SortOption } from '../types';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { ProductGrid } from '../components/product/ProductGrid';
import { SeoMeta } from '../components/ui/SeoMeta';

const SORT_OPTIONS: SortOption[] = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'best-selling', label: 'Best Selling' },
  { value: 'top-rated', label: 'Top Rated' },
];

const ALL_GENDERS: Gender[] = ['Men', 'Women', 'Unisex'];
const ALL_SIZES: ClothingSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const EMPTY_FILTERS: ProductFilters = {
  genders: [],
  minPrice: '',
  maxPrice: '',
  sizes: [],
  colors: [],
  availability: 'all',
};

export function CategoryPage() {
  const { seasonSlug, categorySlug } = useParams<{
    seasonSlug: string;
    categorySlug: string;
  }>();
  const { products, categories } = useStore();

  const [filters, setFilters] = useState<ProductFilters>(EMPTY_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption['value']>('recommended');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const season = getSeasonBySlug(seasonSlug);
  const seasonCategories = useMemo(
    () => (season ? getCategoriesBySeason(categories, season.slug) : []),
    [categories, season]
  );
  const category = seasonCategories.find((c) => c.slug === categorySlug);

  const baseProducts = useMemo(() => {
    return products.filter(
      (p) => p.seasonSlug === seasonSlug && p.categorySlug === categorySlug
    );
  }, [products, seasonSlug, categorySlug]);

  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    baseProducts.forEach((p) => {
      p.colors.forEach((c) => {
        if (!map.has(c.name)) map.set(c.name, c.hex);
      });
    });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [baseProducts]);

  const filteredProducts = useMemo(() => {
    let list = [...baseProducts];

    if (filters.genders.length > 0) {
      list = list.filter((p) => filters.genders.includes(p.gender));
    }
    if (filters.minPrice !== '') {
      list = list.filter((p) => getEffectivePrice(p) >= Number(filters.minPrice));
    }
    if (filters.maxPrice !== '') {
      list = list.filter((p) => getEffectivePrice(p) <= Number(filters.maxPrice));
    }
    if (filters.sizes.length > 0) {
      list = list.filter((p) => p.sizes.some((s) => filters.sizes.includes(s)));
    }
    if (filters.colors.length > 0) {
      list = list.filter((p) => p.colors.some((c) => filters.colors.includes(c.name)));
    }
    if (filters.availability === 'in-stock') {
      list = list.filter((p) => p.stock > 0);
    } else if (filters.availability === 'out-of-stock') {
      list = list.filter((p) => p.stock <= 0);
    }

    switch (sortBy) {
      case 'newest':
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      case 'price-asc':
        list.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
        break;
      case 'price-desc':
        list.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
        break;
      case 'best-selling':
        list.sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)) || b.reviewCount - a.reviewCount);
        break;
      case 'top-rated':
        list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      default:
        list.sort((a, b) => Number(Boolean(b.isTrending)) - Number(Boolean(a.isTrending)));
        break;
    }

    return list;
  }, [baseProducts, filters, sortBy]);

  const activeFilterCount =
    filters.genders.length +
    filters.sizes.length +
    filters.colors.length +
    (filters.minPrice !== '' ? 1 : 0) +
    (filters.maxPrice !== '' ? 1 : 0) +
    (filters.availability !== 'all' ? 1 : 0);

  const toggleGender = (g: Gender) =>
    setFilters((prev) => ({
      ...prev,
      genders: prev.genders.includes(g)
        ? prev.genders.filter((x) => x !== g)
        : [...prev.genders, g],
    }));

  const toggleSize = (s: ClothingSize) =>
    setFilters((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(s)
        ? prev.sizes.filter((x) => x !== s)
        : [...prev.sizes, s],
    }));

  const toggleColor = (colorName: string) =>
    setFilters((prev) => ({
      ...prev,
      colors: prev.colors.includes(colorName)
        ? prev.colors.filter((x) => x !== colorName)
        : [...prev.colors, colorName],
    }));

  if (!season || !category) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold text-[#171717]">Category not found</h1>
        <Link
          to="/"
          className="mt-6 inline-block rounded-sm bg-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const filterSidebarContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-3">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#171717]">
          Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
        </span>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={() => setFilters(EMPTY_FILTERS)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#6E6C67] hover:text-[#171717]"
          >
            <RotateCcw className="h-3 w-3" />
            Clear all
          </button>
        )}
      </div>

      {/* Gender */}
      <div>
        <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#171717]">
          Gender
        </h3>
        <div className="space-y-2">
          {ALL_GENDERS.map((g) => (
            <label key={g} className="flex cursor-pointer items-center gap-2.5 text-sm text-[#303030]">
              <input
                type="checkbox"
                checked={filters.genders.includes(g)}
                onChange={() => toggleGender(g)}
                className="h-4 w-4 rounded-sm border-[#C7C4BC] accent-[#171717]"
              />
              <span>{g}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#171717]">
          Price (₹)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                minPrice: e.target.value === '' ? '' : Number(e.target.value),
              }))
            }
            className="rounded-sm border border-[#DDDAD3] bg-white px-2.5 py-2 text-xs text-[#171717] outline-none focus:border-[#171717]"
          />
          <input
            type="number"
            min={0}
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                maxPrice: e.target.value === '' ? '' : Number(e.target.value),
              }))
            }
            className="rounded-sm border border-[#DDDAD3] bg-white px-2.5 py-2 text-xs text-[#171717] outline-none focus:border-[#171717]"
          />
        </div>
      </div>

      {/* Size */}
      <div>
        <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#171717]">
          Size
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {ALL_SIZES.map((s) => {
            const active = filters.sizes.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => toggleSize(s)}
                className={`min-w-[40px] rounded-sm border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
                    : 'border-[#DDDAD3] bg-white text-[#303030] hover:border-[#171717]'
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color */}
      {availableColors.length > 0 && (
        <div>
          <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#171717]">
            Color
          </h3>
          <div className="flex flex-wrap gap-2">
            {availableColors.map((c) => {
              const active = filters.colors.includes(c.name);
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => toggleColor(c.name)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                    active
                      ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
                      : 'border-[#DDDAD3] bg-white text-[#303030] hover:border-[#171717]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  {c.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Availability */}
      <div>
        <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#171717]">
          Availability
        </h3>
        <div className="space-y-2 text-sm text-[#303030]">
          {[
            { value: 'all', label: 'All items' },
            { value: 'in-stock', label: 'In Stock' },
            { value: 'out-of-stock', label: 'Out of Stock' },
          ].map((opt) => (
            <label key={opt.value} className="flex cursor-pointer items-center gap-2.5">
              <input
                type="radio"
                name="availability"
                checked={filters.availability === opt.value}
                onChange={() =>
                  setFilters((prev) => ({
                    ...prev,
                    availability: opt.value as ProductFilters['availability'],
                  }))
                }
                className="h-4 w-4 accent-[#171717]"
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 md:py-10 lg:px-10">
      <SeoMeta
        title={`${season.shortName} ${category.name}`}
        description={category.description}
      />

      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: season.name, to: `/season/${season.slug}` },
          { label: category.name },
        ]}
      />

      {/* Category Header */}
      <div className="mt-6 border-b border-[#E5E2DC] pb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6C67]">
          {season.shortName} Collection
        </p>
        <div className="mt-2 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-[Manrope] text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
              {category.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#6E6C67]">
              {category.description}
            </p>
          </div>
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#6E6C67]">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'Product' : 'Products'}
          </p>
        </div>

        {/* Sibling category switcher pills */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {seasonCategories.map((c) => (
            <Link
              key={c.id}
              to={`/season/${season.slug}/${c.slug}`}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
                c.slug === category.slug
                  ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
                  : 'border-[#DDDAD3] bg-white text-[#303030] hover:border-[#171717]'
              }`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex items-center justify-between gap-4 py-5">
        <button
          type="button"
          onClick={() => setMobileFilterOpen(true)}
          className="inline-flex items-center gap-2 rounded-sm border border-[#171717] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#171717] lg:hidden"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
        </button>

        <div className="hidden text-xs text-[#6E6C67] lg:block">
          Showing {filteredProducts.length} of {baseProducts.length} styles
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="hidden text-xs uppercase tracking-[0.14em] text-[#6E6C67] sm:inline">
            Sort:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption['value'])}
            className="rounded-sm border border-[#DDDAD3] bg-white px-3 py-2 text-xs font-medium text-[#171717] outline-none focus:border-[#171717]"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-sm border border-[#E5E2DC] bg-white/70 p-5">
            {filterSidebarContent}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length > 0 ? (
            <ProductGrid products={filteredProducts} columns={3} />
          ) : (
            <div className="rounded-sm border border-dashed border-[#D5D2CA] bg-white py-16 text-center">
              <p className="text-base font-medium text-[#171717]">
                No items match your selected filters
              </p>
              <p className="mt-1.5 text-sm text-[#6E6C67]">
                Try removing one or more filters to view all {category.name.toLowerCase()}.
              </p>
              <button
                type="button"
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="mt-5 rounded-sm bg-[#171717] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="animate-fade-in absolute inset-0 bg-[#171717]/50 backdrop-blur-[2px]"
            onClick={() => setMobileFilterOpen(false)}
          />
          <div className="animate-slide-right absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col bg-[#FAF9F6] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E2DC] px-5 py-4">
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#171717]">
                Filter Products
              </span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
                className="flex h-8 w-8 items-center justify-center rounded-sm hover:bg-[#EEEEEC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">{filterSidebarContent}</div>
            <div className="border-t border-[#E5E2DC] bg-white p-4">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full rounded-sm bg-[#171717] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6]"
              >
                Show {filteredProducts.length} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

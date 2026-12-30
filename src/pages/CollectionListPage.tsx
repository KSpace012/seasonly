import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { getEffectivePrice } from '../lib/format';
import type { SeasonSlug, SortOption } from '../types';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { ProductGrid } from '../components/product/ProductGrid';
import { SeoMeta } from '../components/ui/SeoMeta';

const META: Record<string, { title: string; eyebrow: string; description: string }> = {
  'new-arrivals': {
    title: 'New Arrivals',
    eyebrow: 'Just Landed',
    description: 'Latest seasonal releases across breathable Summer, layered Winter, and protective Rainy collections.',
  },
  'best-sellers': {
    title: 'Best Sellers',
    eyebrow: 'Customer Favourites',
    description: 'Our highest-rated, most re-ordered wardrobe essentials across all three seasons.',
  },
  all: {
    title: 'All Collections',
    eyebrow: 'Complete Wardrobe',
    description: 'Browse every SEASONLY piece across Summer, Winter, and Rainy collections in one place.',
  },
};

export function CollectionListPage() {
  const { collectionType = 'all' } = useParams<{ collectionType: string }>();
  const { products } = useStore();
  const [seasonFilter, setSeasonFilter] = useState<'all' | SeasonSlug>('all');
  const [sortBy, setSortBy] = useState<SortOption['value']>('recommended');

  const meta = META[collectionType] ?? META.all;

  const list = useMemo(() => {
    let items = [...products];
    if (collectionType === 'new-arrivals') {
      items = items.filter((p) => p.isNewArrival);
    } else if (collectionType === 'best-sellers') {
      items = items.filter((p) => p.isBestSeller);
    }
    if (seasonFilter !== 'all') {
      items = items.filter((p) => p.seasonSlug === seasonFilter);
    }
    switch (sortBy) {
      case 'price-asc':
        items.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
        break;
      case 'price-desc':
        items.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
        break;
      case 'top-rated':
        items.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
      default:
        break;
    }
    return items;
  }, [products, collectionType, seasonFilter, sortBy]);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 md:py-10 lg:px-10">
      <SeoMeta title={meta.title} description={meta.description} />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: meta.title }]} />

      <div className="mt-6 border-b border-[#E5E2DC] pb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6C67]">
          {meta.eyebrow}
        </p>
        <h1 className="mt-2 font-[Manrope] text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
          {meta.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#6E6C67]">{meta.description}</p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 py-6">
        <div className="flex flex-wrap gap-2">
          {(['all', 'summer', 'winter', 'rainy'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSeasonFilter(s)}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium capitalize transition-colors ${
                seasonFilter === s
                  ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
                  : 'border-[#DDDAD3] bg-white text-[#303030] hover:border-[#171717]'
              }`}
            >
              {s === 'all' ? 'All Seasons' : s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-[#6E6C67]">{list.length} items</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption['value'])}
            className="rounded-sm border border-[#DDDAD3] bg-white px-3 py-2 text-xs font-medium text-[#171717] outline-none focus:border-[#171717]"
          >
            <option value="recommended">Recommended</option>
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="top-rated">Top Rated</option>
          </select>
        </div>
      </div>

      <ProductGrid products={list} columns={4} />
    </div>
  );
}

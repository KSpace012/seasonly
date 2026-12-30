import { useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { SeasonSlug } from '../types';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { ProductGrid } from '../components/product/ProductGrid';
import { SeoMeta } from '../components/ui/SeoMeta';

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const initialQuery = params.get('q') ?? '';
  const [input, setInput] = useState(initialQuery);
  const [seasonFilter, setSeasonFilter] = useState<'all' | SeasonSlug>('all');
  const { products, categories } = useStore();

  const activeQuery = (params.get('q') ?? '').trim().toLowerCase();

  const results = useMemo(() => {
    return products.filter((p) => {
      if (seasonFilter !== 'all' && p.seasonSlug !== seasonFilter) return false;
      if (!activeQuery) return true;
      const catName =
        categories.find((c) => c.seasonSlug === p.seasonSlug && c.slug === p.categorySlug)
          ?.name ?? '';
      const haystack = `${p.name} ${p.brand} ${p.seasonSlug} ${p.categorySlug} ${catName} ${p.description} ${p.fabricTag} ${p.gender}`.toLowerCase();
      return haystack.includes(activeQuery);
    });
  }, [products, categories, activeQuery, seasonFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setParams(input.trim() ? { q: input.trim() } : {});
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 md:py-10 lg:px-10">
      <SeoMeta title={activeQuery ? `Search: ${activeQuery}` : 'Search'} />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Search' }]} />

      <div className="mt-6 max-w-2xl">
        <h1 className="font-[Manrope] text-3xl font-bold text-[#171717]">
          {activeQuery ? `Results for “${params.get('q')}”` : 'Search SEASONLY'}
        </h1>
        <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6C67]" />
            <input
              type="search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search products, seasons, categories or fabrics..."
              className="w-full rounded-sm border border-[#DDDAD3] bg-white py-3 pl-10 pr-4 text-sm text-[#171717] outline-none focus:border-[#171717]"
            />
          </div>
          <button
            type="submit"
            className="rounded-sm bg-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6] hover:bg-[#2d2d2d]"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 py-6">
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
        <span className="text-xs text-[#6E6C67]">{results.length} matching styles</span>
      </div>

      {results.length > 0 ? (
        <ProductGrid products={results} columns={4} />
      ) : (
        <div className="rounded-sm border border-dashed border-[#D5D2CA] bg-white py-16 text-center">
          <p className="text-base font-medium text-[#171717]">No products found</p>
          <p className="mt-1 text-sm text-[#6E6C67]">
            Try searching for &ldquo;linen&rdquo;, &ldquo;hoodie&rdquo;, &ldquo;raincoat&rdquo;, or &ldquo;winter&rdquo;.
          </p>
        </div>
      )}
    </div>
  );
}

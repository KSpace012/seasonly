import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, X, ArrowRight, TrendingUp } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { formatINR, getEffectivePrice } from '../../lib/format';

const QUICK_SUGGESTIONS = [
  'Linen Shirt',
  'Hoodie',
  'Rain Jacket',
  'Waterproof Shoes',
  'Supima T-Shirt',
  'Wool Overcoat',
  'Cotton Wear',
  'Shorts',
];

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { products, categories } = useStore();

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 60);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => {
        const catName =
          categories.find((c) => c.seasonSlug === p.seasonSlug && c.slug === p.categorySlug)
            ?.name ?? '';
        const haystack = `${p.name} ${p.brand} ${p.seasonSlug} ${p.categorySlug} ${catName} ${p.description} ${p.fabricTag} ${p.gender}`.toLowerCase();
        return haystack.includes(q);
      })
      .slice(0, 6);
  }, [query, products, categories]);

  const matchedCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return categories
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.seasonSlug.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [query, categories]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    onClose();
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col">
      <div
        className="animate-fade-in absolute inset-0 bg-[#171717]/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="animate-fade-in relative w-full border-b border-[#E2DFD9] bg-[#FAF9F6] shadow-xl">
        <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:px-10">
          <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-[#171717] pb-3">
            <Search className="h-5 w-5 shrink-0 text-[#171717]" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, seasons (Summer, Winter, Rainy), categories or fabrics..."
              className="flex-1 bg-transparent text-base text-[#171717] placeholder:text-[#8E8C86] focus:outline-none sm:text-lg"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-xs font-medium uppercase tracking-wider text-[#6E6C67] hover:text-[#171717]"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="flex h-9 w-9 items-center justify-center rounded-sm text-[#171717] hover:bg-[#EEEEEC]"
            >
              <X className="h-5 w-5" />
            </button>
          </form>

          {/* Suggestions when empty */}
          {!query.trim() && (
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div>
                <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E6C67]">
                  <TrendingUp className="h-3.5 w-3.5" />
                  Popular Searches
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_SUGGESTIONS.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="rounded-full border border-[#DDDAD3] bg-white px-3.5 py-1.5 text-xs font-medium text-[#303030] transition-colors hover:border-[#171717] hover:text-[#171717]"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E6C67]">
                  Explore by Season
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {(['summer', 'winter', 'rainy'] as const).map((s) => (
                    <Link
                      key={s}
                      to={`/season/${s}`}
                      onClick={onClose}
                      className="inline-flex items-center gap-2 rounded-sm bg-[#EEEEEC] px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#171717] transition-colors hover:bg-[#D6C2A5]"
                    >
                      <span>{s}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Live Results */}
          {query.trim() && (
            <div className="mt-6 max-h-[60vh] overflow-y-auto">
              {matchedCategories.length > 0 && (
                <div className="mb-5">
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6E6C67]">
                    Matching Categories
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {matchedCategories.map((c) => (
                      <Link
                        key={c.id}
                        to={`/season/${c.seasonSlug}/${c.slug}`}
                        onClick={onClose}
                        className="rounded-sm border border-[#DDDAD3] bg-white px-3 py-1.5 text-xs font-medium text-[#171717] hover:border-[#171717]"
                      >
                        <span className="capitalize text-[#6E6C67]">{c.seasonSlug}</span>
                        <span className="mx-1.5 text-[#C7C4BC]">/</span>
                        <span>{c.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {results.length > 0 ? (
                <>
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6E6C67]">
                      Top Results
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate(`/search?q=${encodeURIComponent(query.trim())}`);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#171717] hover:opacity-70"
                    >
                      View all results
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
                    {results.map((product) => (
                      <Link
                        key={product.id}
                        to={`/product/${product.slug}`}
                        onClick={onClose}
                        className="group"
                      >
                        <div className="aspect-[3/4] overflow-hidden rounded-sm bg-[#EEEEEC]">
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <p className="mt-2 truncate text-[10px] font-medium uppercase tracking-[0.14em] text-[#6E6C67]">
                          {product.seasonSlug}
                        </p>
                        <p className="truncate text-xs font-medium text-[#171717]">
                          {product.name}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-[#171717]">
                          {formatINR(getEffectivePrice(product))}
                        </p>
                      </Link>
                    ))}
                  </div>
                </>
              ) : (
                <div className="py-10 text-center">
                  <p className="text-sm font-medium text-[#171717]">
                    No products matched &ldquo;{query}&rdquo;
                  </p>
                  <p className="mt-1 text-xs text-[#6E6C67]">
                    Try searching by season (Summer, Winter, Rainy) or category (Hoodies, Shirts, Raincoats).
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

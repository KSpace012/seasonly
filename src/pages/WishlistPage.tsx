import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatINR, getEffectivePrice } from '../lib/format';
import type { Product } from '../types';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { QuickSizeModal } from '../components/product/QuickSizeModal';
import { SeoMeta } from '../components/ui/SeoMeta';

export function WishlistPage() {
  const { productIds, removeFromWishlist } = useWishlist();
  const { products } = useStore();
  const { showToast } = useToast();
  const [quickAddProduct, setQuickAddProduct] = useState<Product | null>(null);

  const savedProducts = productIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 md:py-10 lg:px-10">
      <SeoMeta title="Wishlist" />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Wishlist' }]} />

      <div className="mt-6 border-b border-[#E5E2DC] pb-5">
        <h1 className="font-[Manrope] text-3xl font-bold text-[#171717]">
          Saved Wishlist ({savedProducts.length})
        </h1>
        <p className="mt-1 text-sm text-[#6E6C67]">
          Your curated seasonal favourites, ready to move into your bag anytime.
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <div className="py-20 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#EEEEEC] text-[#6E6C67]">
            <Heart className="h-7 w-7" strokeWidth={1.4} />
          </div>
          <h2 className="text-xl font-semibold text-[#171717]">Your wishlist is empty</h2>
          <p className="mt-2 text-sm text-[#6E6C67]">
            Tap the heart icon on any product to save it here.
          </p>
          <Link
            to="/collections/all"
            className="mt-6 inline-block rounded-sm bg-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6]"
          >
            Explore Collections
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <div key={product.id} className="flex flex-col rounded-sm border border-[#E5E2DC] bg-white">
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-sm bg-[#EEEEEC]">
                <Link to={`/product/${product.slug}`}>
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    removeFromWishlist(product.id);
                    showToast('Removed from wishlist.', 'info');
                  }}
                  aria-label="Remove from wishlist"
                  className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#FAF9F6]/90 text-[#171717] hover:bg-[#171717] hover:text-[#FAF9F6]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E6C67]">
                  {product.seasonSlug}
                </p>
                <Link
                  to={`/product/${product.slug}`}
                  className="mt-0.5 line-clamp-1 text-sm font-medium text-[#171717]"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-sm font-semibold text-[#171717]">
                  {formatINR(getEffectivePrice(product))}
                </p>
                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => setQuickAddProduct(product)}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-sm bg-[#171717] py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF9F6] hover:bg-[#2c2c2c] disabled:bg-[#8E8C86]"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  {product.stock <= 0 ? 'Out of Stock' : 'Move to Bag'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {quickAddProduct && (
        <QuickSizeModal
          product={quickAddProduct}
          onClose={() => {
            setQuickAddProduct(null);
          }}
        />
      )}
    </div>
  );
}

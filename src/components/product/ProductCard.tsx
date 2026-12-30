import { Link } from 'react-router-dom';
import { Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '../../types';
import { formatINR, getDiscountPercent, getEffectivePrice } from '../../lib/format';
import { useWishlist } from '../../context/WishlistContext';
import { useToast } from '../../context/ToastContext';
import { RatingStars } from '../ui/RatingStars';

interface ProductCardProps {
  product: Product;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({ product, onQuickAdd }: ProductCardProps) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const saved = isWishlisted(product.id);
  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product.price, product.discountPrice);
  const outOfStock = product.stock <= 0;

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(product.id);
    showToast(
      added ? `Saved "${product.name}" to wishlist.` : `Removed from wishlist.`,
      'info'
    );
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    onQuickAdd(product);
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-[#EEEEEC]">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          {product.images[1] && (
            <img
              src={product.images[1]}
              alt=""
              loading="lazy"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {outOfStock && (
            <span className="rounded-sm bg-[#171717]/90 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]">
              Sold Out
            </span>
          )}
          {!outOfStock && product.isBestSeller && (
            <span className="rounded-sm bg-[#171717] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]">
              Best Seller
            </span>
          )}
          {!outOfStock && !product.isBestSeller && product.isNewArrival && (
            <span className="rounded-sm bg-[#D6C2A5] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#171717]">
              New
            </span>
          )}
          {!outOfStock && discountPct > 0 && (
            <span className="rounded-sm bg-[#FAF9F6]/95 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#171717]">
              −{discountPct}%
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className={`absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full border transition-all ${
            saved
              ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
              : 'border-white/70 bg-[#FAF9F6]/90 text-[#171717] hover:bg-[#171717] hover:text-[#FAF9F6]'
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} strokeWidth={1.7} />
        </button>

        {/* Quick Add Bar */}
        <div className="absolute inset-x-2.5 bottom-2.5 translate-y-1 opacity-100 transition-all duration-300 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={outOfStock}
            className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#171717]/95 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF9F6] backdrop-blur-sm transition-colors hover:bg-[#171717] disabled:cursor-not-allowed disabled:bg-[#8E8C86]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {outOfStock ? 'Out of Stock' : 'Quick Add'}
          </button>
        </div>
      </div>

      {/* Meta */}
      <div className="mt-3 flex flex-1 flex-col">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E6C67]">
            {product.seasonSlug} · {product.gender}
          </span>
          <div className="flex items-center gap-1" title={`${product.colors.length} color(s)`}>
            {product.colors.slice(0, 4).map((c) => (
              <span
                key={c.name}
                className="h-2.5 w-2.5 rounded-full border border-black/15"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-1 line-clamp-1 text-sm font-medium text-[#171717] transition-colors hover:text-[#6E6C67]"
        >
          {product.name}
        </Link>

        <div className="mt-1">
          <RatingStars rating={product.rating} count={product.reviewCount} />
        </div>

        <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
          <span className="text-sm font-semibold text-[#171717]">
            {formatINR(effectivePrice)}
          </span>
          {discountPct > 0 && (
            <>
              <span className="text-xs text-[#8E8C86] line-through">
                {formatINR(product.price)}
              </span>
              <span className="text-[11px] font-medium text-[#8B5A2B]">
                ({discountPct}% off)
              </span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

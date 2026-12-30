import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Heart,
  Minus,
  Plus,
  Ruler,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Check,
  AlertCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { getSeasonBySlug } from '../data/seasons';
import { formatINR, getDiscountPercent, getEffectivePrice } from '../lib/format';
import type { ClothingSize, ProductColor } from '../types';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { RatingStars } from '../components/ui/RatingStars';
import { SizeGuideModal } from '../components/product/SizeGuideModal';
import { ProductGrid } from '../components/product/ProductGrid';
import { SeoMeta } from '../components/ui/SeoMeta';

export function ProductDetailPage() {
  const { productSlug } = useParams<{ productSlug: string }>();
  const navigate = useNavigate();
  const { products, categories, getProductBySlug, updateProduct } = useStore();
  const { addItem, openDrawer } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();

  const product = getProductBySlug(productSlug ?? '');

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState<ProductColor | null>(null);
  const [selectedSize, setSelectedSize] = useState<ClothingSize | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [validationError, setValidationError] = useState('');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  // Review form state
  const [reviewName, setReviewName] = useState('');
  const [reviewCity, setReviewCity] = useState('');
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewRating, setReviewRating] = useState(5);

  const season = product ? getSeasonBySlug(product.seasonSlug) : undefined;
  const category = useMemo(
    () =>
      product
        ? categories.find(
            (c) => c.seasonSlug === product.seasonSlug && c.slug === product.categorySlug
          )
        : undefined,
    [categories, product]
  );

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameSeason = products.filter(
      (p) => p.id !== product.id && p.seasonSlug === product.seasonSlug
    );
    const sameCat = sameSeason.filter((p) => p.categorySlug === product.categorySlug);
    const others = sameSeason.filter((p) => p.categorySlug !== product.categorySlug);
    return [...sameCat, ...others].slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold text-[#171717]">Product not found</h1>
        <p className="mt-2 text-sm text-[#6E6C67]">
          This style may have been removed or moved.
        </p>
        <Link
          to="/collections/all"
          className="mt-6 inline-block rounded-sm bg-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]"
        >
          Browse All Products
        </Link>
      </div>
    );
  }

  const saved = isWishlisted(product.id);
  const effectivePrice = getEffectivePrice(product);
  const discountPct = getDiscountPercent(product.price, product.discountPrice);
  const outOfStock = product.stock <= 0;
  const activeImg = product.images[activeImageIdx] ?? product.images[0];

  const validateAndGetSelection = (): { color: ProductColor; size: ClothingSize } | null => {
    if (outOfStock) {
      setValidationError('This item is currently out of stock.');
      return null;
    }
    if (!selectedColor) {
      setValidationError('Please select a color before adding to bag.');
      return null;
    }
    if (!selectedSize) {
      setValidationError('Please select a size before adding to bag.');
      return null;
    }
    setValidationError('');
    return { color: selectedColor, size: selectedSize };
  };

  const handleAddToCart = () => {
    const sel = validateAndGetSelection();
    if (!sel) return;
    addItem(product, sel.size, sel.color, quantity);
    showToast(`Added ${quantity} × ${product.name} (${sel.size}, ${sel.color.name}) to bag.`);
    openDrawer();
  };

  const handleBuyNow = () => {
    const sel = validateAndGetSelection();
    if (!sel) return;
    addItem(product, sel.size, sel.color, quantity);
    navigate('/checkout');
  };

  const handleWishlist = () => {
    const added = toggleWishlist(product.id);
    showToast(added ? 'Saved to your wishlist.' : 'Removed from wishlist.', 'info');
  };

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) {
      showToast('Please enter your name and review comment.', 'error');
      return;
    }
    const newRev = {
      id: `rev-${Date.now()}`,
      author: reviewName.trim(),
      city: reviewCity.trim() || 'India',
      rating: reviewRating,
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      title: reviewTitle.trim() || 'Great seasonal piece',
      comment: reviewComment.trim(),
      verifiedPurchase: false,
    };
    const nextReviews = [newRev, ...product.reviews];
    const nextCount = product.reviewCount + 1;
    const nextRating = Number(
      ((product.rating * product.reviewCount + reviewRating) / nextCount).toFixed(1)
    );
    updateProduct(product.id, {
      reviews: nextReviews,
      reviewCount: nextCount,
      rating: nextRating,
    });
    setReviewName('');
    setReviewCity('');
    setReviewTitle('');
    setReviewComment('');
    setReviewRating(5);
    showToast('Thank you! Your review has been added.');
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 md:py-10 lg:px-10">
      <SeoMeta title={product.name} description={product.shortDescription} />

      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: season?.name ?? product.seasonSlug, to: `/season/${product.seasonSlug}` },
          ...(category
            ? [{ label: category.name, to: `/season/${product.seasonSlug}/${category.slug}` }]
            : []),
          { label: product.name },
        ]}
      />

      {/* Main Product Grid */}
      <div className="mt-7 grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Image Gallery */}
        <div className="lg:col-span-7">
          <div className="grid gap-3 sm:grid-cols-12">
            {/* Thumbnails */}
            {product.images.length > 1 && (
              <div className="order-2 flex gap-2.5 overflow-x-auto sm:order-1 sm:col-span-2 sm:flex-col no-scrollbar">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-sm border transition-all sm:w-full ${
                      idx === activeImageIdx
                        ? 'border-[#171717] ring-1 ring-[#171717]'
                        : 'border-[#E2DFD9] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${product.name} view ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Main Large Image */}
            <div
              className={`order-1 relative aspect-[3/4] overflow-hidden rounded-sm bg-[#EEEEEC] sm:order-2 ${
                product.images.length > 1 ? 'sm:col-span-10' : 'sm:col-span-12'
              }`}
            >
              <img
                src={activeImg}
                alt={product.name}
                className="h-full w-full object-cover object-center transition-all duration-300"
              />
              {product.isDemoData && (
                <span className="absolute bottom-3 left-3 rounded-sm bg-[#171717]/75 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#FAF9F6] backdrop-blur-sm">
                  Demo Catalog Item
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Product Info */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E6C67]">
              <span>{product.brand}</span>
              <span>·</span>
              <span className="capitalize">{product.seasonSlug}</span>
              <span>·</span>
              <span>{product.gender}</span>
            </div>

            <h1 className="mt-2 font-[Manrope] text-2xl font-bold tracking-tight text-[#171717] sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-3">
              <RatingStars rating={product.rating} count={product.reviewCount} showValue size="md" />
              <span className="text-xs text-[#8E8C86]">SKU: {product.sku}</span>
            </div>

            {/* Price */}
            <div className="mt-5 flex flex-wrap items-baseline gap-3 border-b border-[#E5E2DC] pb-5">
              <span className="text-2xl font-bold text-[#171717]">
                {formatINR(effectivePrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-base text-[#8E8C86] line-through">
                    {formatINR(product.price)}
                  </span>
                  <span className="rounded-sm bg-[#D6C2A5]/60 px-2 py-0.5 text-xs font-semibold text-[#171717]">
                    {discountPct}% OFF
                  </span>
                </>
              )}
              <span className="w-full text-[11px] text-[#6E6C67]">
                Inclusive of all taxes · Free shipping on orders above ₹1,999
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#303030]">
              {product.description}
            </p>
            <p className="mt-2 text-xs font-medium text-[#6E6C67]">
              Fabric: {product.fabricTag}
            </p>

            {/* Color Selection */}
            <div className="mt-6">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]">
                  Color:{' '}
                  <span className="font-normal text-[#6E6C67]">
                    {selectedColor ? selectedColor.name : 'Select a color'}
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((color) => {
                  const active = selectedColor?.name === color.name;
                  return (
                    <button
                      key={color.name}
                      type="button"
                      onClick={() => {
                        setSelectedColor(color);
                        setValidationError('');
                      }}
                      className={`inline-flex items-center gap-2 rounded-sm border px-3 py-2 text-xs font-medium transition-colors ${
                        active
                          ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
                          : 'border-[#DDDAD3] bg-white text-[#171717] hover:border-[#171717]'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: color.hex }}
                      />
                      {color.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selection */}
            <div className="mt-6">
              <div className="mb-2.5 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]">
                  Size:{' '}
                  <span className="font-normal text-[#6E6C67]">
                    {selectedSize ?? 'Select a size'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#171717] underline underline-offset-4 hover:opacity-70"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  Size Guide
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        setValidationError('');
                      }}
                      className={`min-w-[52px] rounded-sm border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                        active
                          ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
                          : 'border-[#DDDAD3] bg-white text-[#171717] hover:border-[#171717]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stock & Quantity */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center rounded-sm border border-[#DDDAD3] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-10 w-10 items-center justify-center text-[#171717] hover:bg-[#EEEEEC]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[36px] text-center text-sm font-semibold text-[#171717]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  disabled={outOfStock || quantity >= product.stock}
                  aria-label="Increase quantity"
                  className="flex h-10 w-10 items-center justify-center text-[#171717] hover:bg-[#EEEEEC] disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="text-xs font-medium">
                {outOfStock ? (
                  <span className="inline-flex items-center gap-1.5 text-red-600">
                    <AlertCircle className="h-4 w-4" />
                    Out of Stock
                  </span>
                ) : product.stock <= 6 ? (
                  <span className="inline-flex items-center gap-1.5 text-amber-700">
                    <AlertCircle className="h-4 w-4" />
                    Only {product.stock} left in stock
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700">
                    <Check className="h-4 w-4" />
                    In Stock ({product.stock} available)
                  </span>
                )}
              </div>
            </div>

            {validationError && (
              <div className="mt-4 flex items-center gap-2 rounded-sm border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-6 space-y-2.5">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={outOfStock}
                  className="flex flex-1 items-center justify-center gap-2 rounded-sm bg-[#171717] py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-colors hover:bg-[#2c2c2c] disabled:cursor-not-allowed disabled:bg-[#8E8C86]"
                >
                  <ShoppingBag className="h-4 w-4" />
                  {outOfStock ? 'Sold Out' : 'Add to Cart'}
                </button>
                <button
                  type="button"
                  onClick={handleWishlist}
                  aria-label="Toggle wishlist"
                  className={`flex h-[50px] w-[52px] shrink-0 items-center justify-center rounded-sm border transition-colors ${
                    saved
                      ? 'border-[#171717] bg-[#171717] text-[#FAF9F6]'
                      : 'border-[#171717] bg-white text-[#171717] hover:bg-[#EEEEEC]'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                </button>
              </div>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={outOfStock}
                className="w-full rounded-sm border border-[#171717] bg-[#D6C2A5] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#171717] transition-colors hover:bg-[#e1d1b9] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Buy Now
              </button>
            </div>

            {/* Delivery & Return Summary */}
            <div className="mt-6 space-y-3 rounded-sm border border-[#E5E2DC] bg-white p-4 text-xs text-[#303030]">
              <div className="flex items-start gap-3">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#171717]" />
                <div>
                  <p className="font-semibold text-[#171717]">Fast Pan-India Delivery</p>
                  <p className="text-[#6E6C67]">
                    Dispatches within 24–48 hrs. Free shipping on orders above ₹1,999. Estimated delivery: 4–6 business days.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 border-t border-[#EEEEEC] pt-3">
                <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-[#171717]" />
                <div>
                  <p className="font-semibold text-[#171717]">15-Day Easy Return &amp; Exchange</p>
                  <p className="text-[#6E6C67]">
                    Unworn items with original tags qualify for free size exchange or easy refund pickup.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 border-t border-[#EEEEEC] pt-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#171717]" />
                <div>
                  <p className="font-semibold text-[#171717]">Care Instructions</p>
                  <p className="text-[#6E6C67]">{product.careNote}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications & Reviews */}
      <div className="mt-16 grid gap-10 border-t border-[#E5E2DC] pt-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h2 className="font-[Manrope] text-xl font-semibold text-[#171717]">
            Product Specifications
          </h2>
          <dl className="mt-5 divide-y divide-[#E5E2DC] rounded-sm border border-[#E5E2DC] bg-white text-sm">
            {product.specifications.map((spec) => (
              <div key={spec.label} className="grid grid-cols-5 gap-3 px-4 py-3">
                <dt className="col-span-2 font-medium text-[#6E6C67]">{spec.label}</dt>
                <dd className="col-span-3 font-medium text-[#171717]">{spec.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-7">
          <div className="flex items-baseline justify-between">
            <h2 className="font-[Manrope] text-xl font-semibold text-[#171717]">
              Customer Reviews ({product.reviewCount})
            </h2>
            <RatingStars rating={product.rating} showValue />
          </div>

          <div className="mt-5 space-y-4">
            {product.reviews.length > 0 ? (
              product.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-sm border border-[#E5E2DC] bg-white p-5"
                >
                  <div className="flex items-center justify-between">
                    <RatingStars rating={rev.rating} />
                    <span className="text-[11px] text-[#8E8C86]">{rev.date}</span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-[#171717]">{rev.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#303030]">{rev.comment}</p>
                  <p className="mt-3 text-xs text-[#6E6C67]">
                    {rev.author} · {rev.city}
                    {rev.verifiedPurchase && (
                      <span className="ml-2 text-emerald-700">✓ Verified Purchase</span>
                    )}
                  </p>
                </div>
              ))
            ) : (
              <div className="rounded-sm border border-dashed border-[#D5D2CA] bg-white p-6 text-sm text-[#6E6C67]">
                No written reviews yet for this demo item. Be the first to share your thoughts below.
              </div>
            )}
          </div>

          {/* Add Review Form */}
          <form
            onSubmit={handleReviewSubmit}
            className="mt-6 rounded-sm border border-[#E5E2DC] bg-[#F4F2ED] p-5"
          >
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#171717]">
              Write a Review
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Your name *"
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                className="rounded-sm border border-[#DDDAD3] bg-white px-3 py-2 text-sm outline-none focus:border-[#171717]"
              />
              <input
                type="text"
                placeholder="City (e.g. Mumbai)"
                value={reviewCity}
                onChange={(e) => setReviewCity(e.target.value)}
                className="rounded-sm border border-[#DDDAD3] bg-white px-3 py-2 text-sm outline-none focus:border-[#171717]"
              />
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Headline"
                value={reviewTitle}
                onChange={(e) => setReviewTitle(e.target.value)}
                className="rounded-sm border border-[#DDDAD3] bg-white px-3 py-2 text-sm outline-none focus:border-[#171717] sm:col-span-2"
              />
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="rounded-sm border border-[#DDDAD3] bg-white px-3 py-2 text-sm outline-none focus:border-[#171717]"
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Star{n > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={3}
              placeholder="Share fit, fabric, and weather performance... *"
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="mt-3 w-full rounded-sm border border-[#DDDAD3] bg-white px-3 py-2 text-sm outline-none focus:border-[#171717]"
            />
            <button
              type="submit"
              className="mt-3 rounded-sm bg-[#171717] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6] hover:bg-[#2d2d2d]"
            >
              Submit Review
            </button>
          </form>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-[#E5E2DC] pt-12">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6C67]">
                Complete the Look
              </p>
              <h2 className="mt-1 font-[Manrope] text-2xl font-semibold text-[#171717]">
                Related {season?.shortName} Styles
              </h2>
            </div>
            <Link
              to={`/season/${product.seasonSlug}`}
              className="text-xs font-semibold uppercase tracking-[0.14em] text-[#171717] underline underline-offset-4"
            >
              View Season
            </Link>
          </div>
          <ProductGrid products={relatedProducts} columns={4} />
        </section>
      )}

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        categorySlug={product.categorySlug}
      />
    </div>
  );
}

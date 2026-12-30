import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatINR, FREE_SHIPPING_THRESHOLD } from '../../lib/format';

export function CartDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    shipping,
    discount,
    total,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (isDrawerOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isDrawerOpen]);

  if (!isDrawerOpen) return null;

  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - (subtotal - discount));
  const progress = Math.min(100, ((subtotal - discount) / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="animate-fade-in absolute inset-0 bg-[#171717]/45 backdrop-blur-[2px]"
        onClick={closeDrawer}
      />
      <aside
        aria-label="Shopping Bag"
        className="animate-slide-right relative flex h-full w-full max-w-md flex-col bg-[#FAF9F6] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E2DC] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#171717]" />
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#171717]">
              Shopping Bag ({totalCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close shopping bag"
            className="flex h-9 w-9 items-center justify-center rounded-sm text-[#171717] hover:bg-[#EEEEEC]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping meter */}
        {items.length > 0 && (
          <div className="border-b border-[#E5E2DC] bg-[#F3F1EC] px-6 py-3">
            <p className="text-xs text-[#303030]">
              {remainingForFree === 0 ? (
                <span className="font-medium text-[#171717]">
                  You have unlocked <strong>FREE Express Shipping</strong>!
                </span>
              ) : (
                <>
                  Add <strong className="text-[#171717]">{formatINR(remainingForFree)}</strong> more for free shipping.
                </>
              )}
            </p>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#DDDAD3]">
              <div
                className="h-full bg-[#171717] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#EEEEEC] text-[#6E6C67]">
              <ShoppingBag className="h-7 w-7" strokeWidth={1.4} />
            </div>
            <h3 className="text-lg font-semibold text-[#171717]">Your bag is empty</h3>
            <p className="mt-2 text-sm text-[#6E6C67]">
              Explore our Summer, Winter, and Rainy collections to build your seasonal wardrobe.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {(['summer', 'winter', 'rainy'] as const).map((s) => (
                <Link
                  key={s}
                  to={`/season/${s}`}
                  onClick={closeDrawer}
                  className="rounded-sm bg-[#171717] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FAF9F6] transition-colors hover:bg-[#2d2d2d]"
                >
                  {s}
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4">
              <ul className="divide-y divide-[#E5E2DC]">
                {items.map((item) => (
                  <li key={item.key} className="flex gap-4 py-4">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={closeDrawer}
                      className="h-24 w-[76px] shrink-0 overflow-hidden rounded-sm bg-[#EEEEEC]"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#6E6C67]">
                            {item.seasonSlug}
                          </p>
                          <Link
                            to={`/product/${item.slug}`}
                            onClick={closeDrawer}
                            className="text-sm font-medium text-[#171717] hover:underline"
                          >
                            {item.name}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label={`Remove ${item.name}`}
                          className="text-[#8E8C86] transition-colors hover:text-[#171717]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-xs text-[#6E6C67]">
                        <span>Size: {item.size}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-full border border-black/15"
                            style={{ backgroundColor: item.color.hex }}
                          />
                          {item.color.name}
                        </span>
                      </div>

                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="inline-flex items-center rounded-sm border border-[#DDDAD3] bg-white">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity - 1)}
                            aria-label="Decrease quantity"
                            className="flex h-7 w-7 items-center justify-center text-[#171717] hover:bg-[#EEEEEC]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[26px] text-center text-xs font-medium text-[#171717]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.key, item.quantity + 1)}
                            disabled={item.quantity >= item.maxStock}
                            aria-label="Increase quantity"
                            className="flex h-7 w-7 items-center justify-center text-[#171717] hover:bg-[#EEEEEC] disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#171717]">
                          {formatINR(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Footer totals */}
            <div className="border-t border-[#E5E2DC] bg-white px-6 py-5">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#6E6C67]">
                  <span>Subtotal</span>
                  <span className="text-[#171717]">{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>−{formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#6E6C67]">
                  <span>Shipping</span>
                  <span className="text-[#171717]">
                    {shipping === 0 ? 'Free' : formatINR(shipping)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#EEEEEC] pt-2.5 text-base font-semibold text-[#171717]">
                  <span>Total</span>
                  <span>{formatINR(total)}</span>
                </div>
              </div>

              <div className="mt-4 grid gap-2">
                <Link
                  to="/checkout"
                  onClick={closeDrawer}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-sm bg-[#171717] py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-colors hover:bg-[#2c2c2c]"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  to="/cart"
                  onClick={closeDrawer}
                  className="inline-flex w-full items-center justify-center rounded-sm border border-[#171717] py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#171717] transition-colors hover:bg-[#EEEEEC]"
                >
                  View Full Bag &amp; Coupons
                </Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

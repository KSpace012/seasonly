import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { COUPONS } from '../data/coupons';
import { formatINR, FREE_SHIPPING_THRESHOLD } from '../lib/format';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { SeoMeta } from '../components/ui/SeoMeta';

export function CartPage() {
  const {
    items,
    subtotal,
    shipping,
    discount,
    total,
    appliedCoupon,
    updateQuantity,
    removeItem,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { showToast } = useToast();

  const [codeInput, setCodeInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleApplyCoupon = (e: FormEvent) => {
    e.preventDefault();
    const res = applyCoupon(codeInput);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) {
      setCodeInput('');
      showToast(res.message);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <SeoMeta title="Shopping Bag" />
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-[#EEEEEC] text-[#6E6C67]">
          <ShoppingBag className="h-9 w-9" strokeWidth={1.3} />
        </div>
        <h1 className="font-[Manrope] text-3xl font-semibold text-[#171717]">
          Your shopping bag is empty
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-[#6E6C67]">
          Discover lightweight Summer cottons, cozy Winter layers, and sleek Rainy protection crafted for modern wardrobes.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {(['summer', 'winter', 'rainy'] as const).map((s) => (
            <Link
              key={s}
              to={`/season/${s}`}
              className="rounded-sm bg-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-colors hover:bg-[#2c2c2c]"
            >
              Shop {s}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - (subtotal - discount));

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 md:py-10 lg:px-10">
      <SeoMeta title="Shopping Bag" />
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Shopping Bag' }]} />

      <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-b border-[#E5E2DC] pb-5">
        <h1 className="font-[Manrope] text-3xl font-bold text-[#171717]">Shopping Bag</h1>
        <button
          type="button"
          onClick={() => {
            clearCart();
            showToast('Shopping bag cleared.', 'info');
          }}
          className="text-xs font-medium text-[#6E6C67] underline underline-offset-4 hover:text-[#171717]"
        >
          Clear bag
        </button>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Items List */}
        <div className="lg:col-span-8">
          <ul className="divide-y divide-[#E5E2DC] rounded-sm border border-[#E5E2DC] bg-white">
            {items.map((item) => (
              <li key={item.key} className="flex flex-col gap-4 p-4 sm:flex-row sm:p-5">
                <Link
                  to={`/product/${item.slug}`}
                  className="aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-sm bg-[#EEEEEC] sm:w-28"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6E6C67]">
                        {item.seasonSlug}
                      </p>
                      <Link
                        to={`/product/${item.slug}`}
                        className="mt-0.5 block text-base font-semibold text-[#171717] hover:underline"
                      >
                        {item.name}
                      </Link>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#6E6C67]">
                        <span>Size: <strong className="text-[#171717]">{item.size}</strong></span>
                        <span className="inline-flex items-center gap-1.5">
                          Color:
                          <span
                            className="h-3 w-3 rounded-full border border-black/15"
                            style={{ backgroundColor: item.color.hex }}
                          />
                          <strong className="text-[#171717]">{item.color.name}</strong>
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      aria-label={`Remove ${item.name}`}
                      className="flex h-8 w-8 items-center justify-center rounded-sm text-[#8E8C86] transition-colors hover:bg-[#EEEEEC] hover:text-[#171717]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-4">
                    <div className="inline-flex items-center rounded-sm border border-[#DDDAD3] bg-[#FAF9F6]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="flex h-9 w-9 items-center justify-center text-[#171717] hover:bg-[#EEEEEC]"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[32px] text-center text-xs font-semibold text-[#171717]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        disabled={item.quantity >= item.maxStock}
                        aria-label="Increase quantity"
                        className="flex h-9 w-9 items-center justify-center text-[#171717] hover:bg-[#EEEEEC] disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-base font-bold text-[#171717]">
                        {formatINR(item.unitPrice * item.quantity)}
                      </p>
                      {item.originalPrice > item.unitPrice && (
                        <p className="text-xs text-[#8E8C86] line-through">
                          {formatINR(item.originalPrice * item.quantity)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Summary & Coupons */}
        <div className="lg:col-span-4">
          <div className="sticky top-24 space-y-5 rounded-sm border border-[#E5E2DC] bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#171717]">
              Order Summary
            </h2>

            {/* Coupon Form */}
            <div className="border-y border-[#EEEEEC] py-4">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#171717]">
                <Tag className="h-3.5 w-3.5" />
                Apply Promo Coupon
              </p>

              {appliedCoupon ? (
                <div className="flex items-center justify-between rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                  <span>
                    <strong>{appliedCoupon.code}</strong> — {appliedCoupon.title}
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label="Remove coupon"
                    className="ml-2 text-emerald-700 hover:text-emerald-950"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. FIRST10"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    className="flex-1 rounded-sm border border-[#DDDAD3] px-3 py-2 text-xs uppercase tracking-wider text-[#171717] outline-none focus:border-[#171717]"
                  />
                  <button
                    type="submit"
                    className="rounded-sm bg-[#171717] px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF9F6] hover:bg-[#2c2c2c]"
                  >
                    Apply
                  </button>
                </form>
              )}

              {couponMsg && !appliedCoupon && (
                <p className={`mt-2 text-[11px] ${couponMsg.ok ? 'text-emerald-700' : 'text-red-600'}`}>
                  {couponMsg.text}
                </p>
              )}

              {/* Available quick coupons */}
              <div className="mt-3 flex flex-wrap gap-1.5">
                {COUPONS.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      const res = applyCoupon(c.code);
                      setCouponMsg({ ok: res.ok, text: res.message });
                      if (res.ok) showToast(res.message);
                    }}
                    className="rounded-sm border border-dashed border-[#C7C4BC] px-2 py-1 text-[10px] font-semibold tracking-wider text-[#303030] hover:border-[#171717] hover:bg-[#F3F1EC]"
                  >
                    {c.code}
                  </button>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[#6E6C67]">
                <span>Subtotal</span>
                <span className="font-medium text-[#171717]">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Coupon Discount ({appliedCoupon?.code})</span>
                  <span>−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E6C67]">
                <span>Shipping</span>
                <span className="font-medium text-[#171717]">
                  {shipping === 0 ? 'FREE' : formatINR(shipping)}
                </span>
              </div>
              {remainingForFree > 0 && (
                <p className="text-[11px] text-[#6E6C67]">
                  Add {formatINR(remainingForFree)} more to unlock free shipping.
                </p>
              )}
              <div className="flex justify-between border-t border-[#E5E2DC] pt-3 text-base font-bold text-[#171717]">
                <span>Final Payable</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="flex w-full items-center justify-center gap-2 rounded-sm bg-[#171717] py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-colors hover:bg-[#2c2c2c]"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/collections/all"
              className="block text-center text-xs font-medium text-[#6E6C67] hover:text-[#171717]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

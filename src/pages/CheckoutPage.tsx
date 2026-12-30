import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CreditCard,
  Info,
  Lock,
  Smartphone,
  Banknote,
  CheckCircle2,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { estimateDeliveryDate, formatINR, generateOrderNumber } from '../lib/format';
import type { Order, PaymentMethod } from '../types';
import { Breadcrumbs } from '../components/ui/Breadcrumbs';
import { SeoMeta } from '../components/ui/SeoMeta';

export function CheckoutPage() {
  const { items, subtotal, shipping, discount, total, appliedCoupon, clearCart } = useCart();
  const { user } = useAuth();
  const { createOrder } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const defaultAddr = user?.addresses.find((a) => a.isDefault) ?? user?.addresses[0];

  const [fullName, setFullName] = useState(defaultAddr?.fullName ?? user?.name ?? '');
  const [mobile, setMobile] = useState(defaultAddr?.mobile ?? user?.mobile ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [address, setAddress] = useState(defaultAddr?.addressLine ?? '');
  const [city, setCity] = useState(defaultAddr?.city ?? '');
  const [state, setState] = useState(defaultAddr?.state ?? '');
  const [pinCode, setPinCode] = useState(defaultAddr?.pinCode ?? '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold text-[#171717]">No items to check out</h1>
        <p className="mt-2 text-sm text-[#6E6C67]">
          Add items to your shopping bag before proceeding to checkout.
        </p>
        <Link
          to="/collections/all"
          className="mt-6 inline-block rounded-sm bg-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]"
        >
          Explore Collections
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !mobile.trim() || !email.trim() || !address.trim() || !city.trim() || !state.trim() || !pinCode.trim()) {
      setError('Please complete all required customer and shipping address fields.');
      return;
    }
    if (!/^\d{10}$/.test(mobile.replace(/\D/g, ''))) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!/^\d{6}$/.test(pinCode.trim())) {
      setError('Please enter a valid 6-digit PIN code.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setError('');
    setSubmitting(true);

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: generateOrderNumber(),
      userId: user?.id,
      customer: {
        fullName: fullName.trim(),
        mobile: mobile.replace(/\D/g, ''),
        email: email.trim().toLowerCase(),
        address: address.trim(),
        city: city.trim(),
        state: state.trim(),
        pinCode: pinCode.trim(),
      },
      items: items.map((i) => ({
        productId: i.productId,
        name: i.name,
        image: i.image,
        size: i.size,
        colorName: i.color.name,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
      subtotal,
      shipping,
      discount,
      couponCode: appliedCoupon?.code,
      total,
      paymentMethod,
      paymentStatus:
        paymentMethod === 'COD'
          ? 'COD Scheduled'
          : 'Demo Pending (Razorpay Ready)',
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
      estimatedDelivery: estimateDeliveryDate(5),
      isDemoOrder: true,
    };

    window.setTimeout(() => {
      createOrder(newOrder);
      clearCart();
      setSubmitting(false);
      showToast(`Demo order ${newOrder.orderNumber} placed!`);
      navigate(`/order-confirmation/${newOrder.orderNumber}`);
    }, 650);
  };

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 md:py-10 lg:px-10">
      <SeoMeta title="Checkout" />
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Bag', to: '/cart' },
          { label: 'Checkout' },
        ]}
      />

      {/* Progress steps */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DC] pb-5">
        <h1 className="font-[Manrope] text-3xl font-bold text-[#171717]">Checkout</h1>
        <div className="flex items-center gap-3 text-xs font-medium text-[#6E6C67]">
          <span className="inline-flex items-center gap-1 text-[#171717]">
            <CheckCircle2 className="h-3.5 w-3.5" /> 1. Bag
          </span>
          <span>—</span>
          <span className="font-semibold text-[#171717]">2. Shipping &amp; Payment</span>
          <span>—</span>
          <span>3. Confirmation</span>
        </div>
      </div>

      {/* Honest Demo Payment Notice */}
      <div className="mt-6 flex items-start gap-3 rounded-sm border border-[#D6C2A5] bg-[#EDE4D6]/45 p-4 text-xs leading-relaxed text-[#303030]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#171717]" />
        <div>
          <strong className="text-[#171717]">Demo Checkout Mode (No Real Payment Processed):</strong>{' '}
          This storefront simulates order confirmation locally using React state &amp; localStorage. Payment UI is structured for a future <strong>Razorpay</strong> integration — do not enter real card details.
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-10 lg:grid-cols-12" noValidate>
        {/* Left: Form */}
        <div className="space-y-8 lg:col-span-7">
          {/* Customer Details */}
          <section className="rounded-sm border border-[#E5E2DC] bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#171717]">
              1. Customer &amp; Shipping Address
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="checkout-fullName" className="mb-1.5 block text-xs font-medium text-[#303030]">
                  Full Name *
                </label>
                <input
                  id="checkout-fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="w-full rounded-sm border border-[#DDDAD3] px-3.5 py-2.5 text-sm outline-none focus:border-[#171717]"
                />
              </div>
              <div>
                <label htmlFor="checkout-mobile" className="mb-1.5 block text-xs font-medium text-[#303030]">
                  Mobile Number (10 digits) *
                </label>
                <input
                  id="checkout-mobile"
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="9820145678"
                  className="w-full rounded-sm border border-[#DDDAD3] px-3.5 py-2.5 text-sm outline-none focus:border-[#171717]"
                />
              </div>
              <div>
                <label htmlFor="checkout-email" className="mb-1.5 block text-xs font-medium text-[#303030]">
                  Email Address *
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-sm border border-[#DDDAD3] px-3.5 py-2.5 text-sm outline-none focus:border-[#171717]"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="checkout-address" className="mb-1.5 block text-xs font-medium text-[#303030]">
                  Complete Shipping Address *
                </label>
                <textarea
                  id="checkout-address"
                  rows={2}
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Flat / House No., Building, Street, Landmark"
                  className="w-full rounded-sm border border-[#DDDAD3] px-3.5 py-2.5 text-sm outline-none focus:border-[#171717]"
                />
              </div>
              <div>
                <label htmlFor="checkout-city" className="mb-1.5 block text-xs font-medium text-[#303030]">
                  City *
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Mumbai"
                  className="w-full rounded-sm border border-[#DDDAD3] px-3.5 py-2.5 text-sm outline-none focus:border-[#171717]"
                />
              </div>
              <div>
                <label htmlFor="checkout-state" className="mb-1.5 block text-xs font-medium text-[#303030]">
                  State *
                </label>
                <input
                  id="checkout-state"
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="Maharashtra"
                  className="w-full rounded-sm border border-[#DDDAD3] px-3.5 py-2.5 text-sm outline-none focus:border-[#171717]"
                />
              </div>
              <div>
                <label htmlFor="checkout-pinCode" className="mb-1.5 block text-xs font-medium text-[#303030]">
                  PIN Code (6 digits) *
                </label>
                <input
                  id="checkout-pinCode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="400050"
                  className="w-full rounded-sm border border-[#DDDAD3] px-3.5 py-2.5 text-sm outline-none focus:border-[#171717]"
                />
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-sm border border-[#E5E2DC] bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#171717]">
              2. Payment Method (Demo / Razorpay-Ready)
            </h2>
            <div className="mt-4 space-y-3">
              {[
                {
                  id: 'UPI' as PaymentMethod,
                  title: 'UPI (GPay / PhonePe / Paytm)',
                  desc: 'Instant verification simulated in demo mode.',
                  icon: Smartphone,
                },
                {
                  id: 'CARD' as PaymentMethod,
                  title: 'Credit / Debit Card',
                  desc: 'Prepared for Razorpay Checkout modal integration.',
                  icon: CreditCard,
                },
                {
                  id: 'COD' as PaymentMethod,
                  title: 'Cash on Delivery (COD)',
                  desc: 'Pay in cash or UPI upon delivery at your doorstep.',
                  icon: Banknote,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = paymentMethod === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`flex cursor-pointer items-start gap-3.5 rounded-sm border p-4 transition-colors ${
                      active
                        ? 'border-[#171717] bg-[#F6F4EF]'
                        : 'border-[#E2DFD9] hover:border-[#8E8C86]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={active}
                      onChange={() => setPaymentMethod(opt.id)}
                      className="mt-1 h-4 w-4 accent-[#171717]"
                    />
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#171717]" />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[#171717]">{opt.title}</p>
                      <p className="mt-0.5 text-xs text-[#6E6C67]">{opt.desc}</p>
                      {active && opt.id === 'UPI' && (
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="Optional demo UPI handle (e.g. name@upi)"
                          className="mt-3 w-full max-w-xs rounded-sm border border-[#DDDAD3] bg-white px-3 py-2 text-xs outline-none focus:border-[#171717]"
                        />
                      )}
                      {active && opt.id === 'CARD' && (
                        <p className="mt-2 rounded-sm bg-[#EEEEEC] px-3 py-2 text-[11px] text-[#303030]">
                          Live card collection is intentionally disabled in this demo build. Connect `VITE_RAZORPAY_KEY_ID` to enable Razorpay Checkout.
                        </p>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {error && (
            <div className="rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-sm border border-[#E5E2DC] bg-white p-6">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-[#171717]">
              Order Summary ({items.reduce((s, i) => s + i.quantity, 0)} items)
            </h2>

            <ul className="mt-4 max-h-72 divide-y divide-[#EEEEEC] overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3 py-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-16 shrink-0 rounded-sm bg-[#EEEEEC] object-cover"
                  />
                  <div className="flex-1 text-xs">
                    <p className="font-semibold text-[#171717]">{item.name}</p>
                    <p className="mt-0.5 text-[#6E6C67]">
                      {item.size} · {item.color.name} · Qty {item.quantity}
                    </p>
                    <p className="mt-1.5 font-semibold text-[#171717]">
                      {formatINR(item.unitPrice * item.quantity)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-[#E5E2DC] pt-4 text-sm">
              <div className="flex justify-between text-[#6E6C67]">
                <span>Subtotal</span>
                <span className="text-[#171717]">{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span>−{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E6C67]">
                <span>Shipping</span>
                <span className="text-[#171717]">
                  {shipping === 0 ? 'FREE' : formatINR(shipping)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E5E2DC] pt-3 text-base font-bold text-[#171717]">
                <span>Total Payable</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-sm bg-[#171717] py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6] transition-colors hover:bg-[#2c2c2c] disabled:opacity-60"
            >
              <Lock className="h-3.5 w-3.5" />
              {submitting ? 'Placing Demo Order...' : `Place Demo Order · ${formatINR(total)}`}
            </button>
            <p className="mt-3 text-center text-[11px] text-[#8E8C86]">
              No real money will be charged. Ready for Razorpay API integration.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

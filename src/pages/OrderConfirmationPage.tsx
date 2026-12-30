import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatDate, formatINR } from '../lib/format';
import { SeoMeta } from '../components/ui/SeoMeta';

export function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const { orders } = useStore();
  const order = orders.find((o) => o.orderNumber === orderNumber);

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold text-[#171717]">Order not found</h1>
        <Link
          to="/"
          className="mt-6 inline-block rounded-sm bg-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF9F6]"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 md:py-16">
      <SeoMeta title={`Order Confirmed ${order.orderNumber}`} />

      <div className="rounded-sm border border-[#E5E2DC] bg-white p-6 text-center sm:p-10">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#EDE4D6] text-[#171717]">
          <CheckCircle2 className="h-8 w-8" strokeWidth={1.6} />
        </div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E6C67]">
          Demo Order Confirmed
        </p>
        <h1 className="mt-2 font-[Manrope] text-3xl font-bold text-[#171717]">
          Thank you, {order.customer.fullName.split(' ')[0]}!
        </h1>
        <p className="mt-2 text-sm text-[#6E6C67]">
          Your demo order <strong>{order.orderNumber}</strong> has been saved locally. No real payment was charged.
        </p>

        <div className="mt-6 grid gap-3 rounded-sm bg-[#F5F3EE] p-4 text-left text-xs sm:grid-cols-3">
          <div>
            <p className="uppercase tracking-[0.14em] text-[#6E6C67]">Order Date</p>
            <p className="mt-1 font-semibold text-[#171717]">{formatDate(order.createdAt)}</p>
          </div>
          <div>
            <p className="uppercase tracking-[0.14em] text-[#6E6C67]">Payment Mode</p>
            <p className="mt-1 font-semibold text-[#171717]">
              {order.paymentMethod} ({order.paymentStatus})
            </p>
          </div>
          <div>
            <p className="uppercase tracking-[0.14em] text-[#6E6C67]">Estimated Delivery</p>
            <p className="mt-1 font-semibold text-[#171717]">{order.estimatedDelivery}</p>
          </div>
        </div>

        {/* Items */}
        <div className="mt-8 text-left">
          <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]">
            <Package className="h-4 w-4" />
            Items Ordered
          </h2>
          <ul className="divide-y divide-[#EEEEEC] rounded-sm border border-[#E5E2DC]">
            {order.items.map((item, idx) => (
              <li key={`${item.productId}-${idx}`} className="flex items-center gap-4 p-3.5 text-sm">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-16 w-12 rounded-sm bg-[#EEEEEC] object-cover"
                />
                <div className="flex-1">
                  <p className="font-medium text-[#171717]">{item.name}</p>
                  <p className="text-xs text-[#6E6C67]">
                    {item.size} · {item.colorName} · Qty {item.quantity}
                  </p>
                </div>
                <span className="font-semibold text-[#171717]">
                  {formatINR(item.unitPrice * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#6E6C67]">
              <span>Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount ({order.couponCode})</span>
                <span>−{formatINR(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#6E6C67]">
              <span>Shipping</span>
              <span>{order.shipping === 0 ? 'FREE' : formatINR(order.shipping)}</span>
            </div>
            <div className="flex justify-between border-t border-[#E5E2DC] pt-2 text-base font-bold text-[#171717]">
              <span>Total</span>
              <span>{formatINR(order.total)}</span>
            </div>
          </div>

          <div className="mt-6 rounded-sm border border-[#EEEEEC] p-4 text-xs text-[#6E6C67]">
            <p className="font-semibold uppercase tracking-[0.14em] text-[#171717]">
              Shipping To
            </p>
            <p className="mt-1">
              {order.customer.fullName} · +91 {order.customer.mobile}
            </p>
            <p>
              {order.customer.address}, {order.customer.city}, {order.customer.state} – {order.customer.pinCode}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/collections/all"
            className="inline-flex items-center gap-2 rounded-sm bg-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF9F6]"
          >
            Continue Shopping
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            to="/account"
            className="rounded-sm border border-[#171717] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#171717]"
          >
            View My Orders
          </Link>
        </div>
      </div>
    </div>
  );
}

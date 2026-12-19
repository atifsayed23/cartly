import {
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Download,
  MapPin,
  Package,
  ShoppingBag,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PriceBreakdown } from '../components/PriceBreakdown.jsx';
import { useCart } from '../context/cartContext.js';
import { formatINR } from '../utils/pricing.js';

function formatOrderDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

function formatDeliveryDate(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function buildReceiptText(order) {
  const lines = [
    'CARTLY — ORDER RECEIPT (DEMO)',
    '====================================',
    `Order ID:           ${order.id}`,
    `Order Date & Time:  ${formatOrderDateTime(order.placedAt)}`,
    `Payment Method:     ${order.paymentDetail}`,
    `Estimated Delivery: ${formatDeliveryDate(order.estimatedDelivery)}`,
    '',
    'ITEMS',
    '------------------------------------',
    ...order.items.map(
      (item) =>
        `${item.quantity}x ${item.brand} ${item.name} (${item.variant}) — ${formatINR(
          item.price * item.quantity
        )}`
    ),
    '',
    'PRICE SUMMARY',
    '------------------------------------',
    `Total MRP:          ${formatINR(order.totals.mrpTotal)}`,
    `Discount on MRP:    -${formatINR(order.totals.productDiscount)}`,
    ...(order.coupon
      ? [`Coupon (${order.coupon.code}): -${formatINR(order.totals.couponDiscount)}`]
      : []),
    `Delivery Fee:       ${order.totals.isFreeDelivery ? 'FREE' : formatINR(order.totals.deliveryFee)}`,
    `Amount Paid:        ${formatINR(order.totals.total)}`,
    '',
  ];

  if (order.address) {
    lines.push(
      'DELIVERY ADDRESS',
      '------------------------------------',
      `${order.address.fullName} (${order.address.label})`,
      `${order.address.line1}${order.address.line2 ? `, ${order.address.line2}` : ''}`,
      `${order.address.city}, ${order.address.state} - ${order.address.pincode}`,
      `Phone: +91 ${order.address.phone}`,
      ''
    );
  }

  lines.push('Made with love by Mohammed Atif Sayed');
  return lines.join('\n');
}

export function SuccessPage() {
  const navigate = useNavigate();
  const { latestOrder, clearBag } = useCart();
  const [copiedId, setCopiedId] = useState(false);
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  if (!latestOrder) {
    return (
      <section className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-2xl border border-dashed border-neutral-300 bg-white px-6 py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 text-neutral-500">
          <ShoppingBag className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-xl font-semibold text-neutral-900">No recent order found</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Complete a checkout flow to view your order confirmation here.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-neutral-900 px-6 text-sm font-semibold text-white hover:bg-neutral-800"
        >
          Start shopping
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    );
  }

  async function handleCopyOrderId() {
    try {
      await navigator.clipboard.writeText(latestOrder.id);
      setCopiedId(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedId(false), 1600);
    } catch {
      // Clipboard may be unavailable; fail silently.
    }
  }

  function handleDownloadReceipt() {
    const content = buildReceiptText(latestOrder);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${latestOrder.id}-receipt.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function handleContinueShopping() {
    clearBag();
    navigate('/');
  }

  const isCod = latestOrder.paymentMethod === 'cod';

  return (
    <section aria-labelledby="success-heading" className="mx-auto max-w-3xl space-y-6">
      {/* Animated confirmation hero */}
      <div className="rounded-3xl border border-emerald-200 bg-white px-6 py-8 text-center sm:px-10 sm:py-10">
        <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
          <span
            className="animate-success-ring absolute inset-0 rounded-full bg-emerald-200"
            aria-hidden="true"
          />
          <div className="animate-success-pop relative flex h-20 w-20 items-center justify-center rounded-full bg-emerald-600 text-white shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-10 w-10"
              aria-hidden="true"
            >
              <path
                d="M5 13l4 4L19 7"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="animate-success-check"
              />
            </svg>
          </div>
        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-emerald-700">
          Step 05 &middot; Order Confirmed
        </p>
        <h1
          id="success-heading"
          className="mt-1.5 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl"
        >
          {isCod ? 'Order placed!' : 'Payment successful!'}
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-neutral-600">
          Thank you for shopping with Cartly. Your demo order is confirmed and queued for dispatch.
        </p>

        {/* Order ID pill with copy */}
        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2">
          <span className="text-xs font-medium text-neutral-600">Order ID:</span>
          <span className="font-mono text-sm font-bold text-neutral-900">{latestOrder.id}</span>
          <button
            type="button"
            onClick={handleCopyOrderId}
            aria-label={`Copy order ID ${latestOrder.id}`}
            className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-lg border border-neutral-300 bg-white px-2 text-xs font-medium text-neutral-700 hover:border-neutral-900"
          >
            {copiedId ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        </div>

        {/* Key metadata grid */}
        <dl className="mt-6 grid grid-cols-1 gap-3 border-t border-neutral-200 pt-6 text-left sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-neutral-50 p-3.5">
            <dt className="text-xs font-medium text-neutral-500">
              {isCod ? 'Amount due on delivery' : 'Amount paid'}
            </dt>
            <dd className="mt-1 text-lg font-bold text-neutral-900">
              {formatINR(latestOrder.totals.total)}
            </dd>
          </div>

          <div className="rounded-xl bg-neutral-50 p-3.5">
            <dt className="text-xs font-medium text-neutral-500">Payment method</dt>
            <dd className="mt-1 text-sm font-semibold text-neutral-900 break-words">
              {latestOrder.paymentDetail}
            </dd>
          </div>

          <div className="rounded-xl bg-neutral-50 p-3.5">
            <dt className="text-xs font-medium text-neutral-500">Date &amp; time</dt>
            <dd className="mt-1 text-sm font-semibold text-neutral-900">
              {formatOrderDateTime(latestOrder.placedAt)}
            </dd>
          </div>

          <div className="rounded-xl bg-emerald-50 p-3.5">
            <dt className="flex items-center gap-1 text-xs font-medium text-emerald-800">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Estimated delivery
            </dt>
            <dd className="mt-1 text-sm font-bold text-emerald-900">
              {formatDeliveryDate(latestOrder.estimatedDelivery)}
            </dd>
          </div>
        </dl>
      </div>

      {/* Items summary + Delivery address + Breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="space-y-5">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <h2 className="flex items-center gap-2 text-base font-semibold text-neutral-900">
              <Package className="h-4 w-4 text-orange-600" aria-hidden="true" />
              Items summary ({latestOrder.totals.itemCount}{' '}
              {latestOrder.totals.itemCount === 1 ? 'item' : 'items'})
            </h2>

            <ul className="mt-4 divide-y divide-neutral-200">
              {latestOrder.items.map((item) => (
                <li key={item.key} className="flex items-center gap-3.5 py-3.5 first:pt-0 last:pb-0">
                  <img
                    src={item.image}
                    alt={`${item.brand} ${item.name}`}
                    className="h-16 w-14 shrink-0 rounded-xl bg-neutral-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">
                      {item.brand}
                    </p>
                    <p className="truncate text-sm font-semibold text-neutral-900">{item.name}</p>
                    <p className="text-xs text-neutral-600">
                      {item.variantLabel}: {item.variant} &middot; Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-bold text-neutral-900">
                    {formatINR(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {latestOrder.address && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-5 text-sm">
              <h2 className="flex items-center gap-2 text-base font-semibold text-neutral-900">
                <MapPin className="h-4 w-4 text-orange-600" aria-hidden="true" />
                Delivering to
              </h2>
              <p className="mt-3 font-semibold text-neutral-900">
                {latestOrder.address.fullName}{' '}
                <span className="ml-1.5 rounded-full bg-neutral-200 px-2 py-0.5 text-[11px] font-semibold text-neutral-700">
                  {latestOrder.address.label}
                </span>
              </p>
              <p className="mt-1 text-neutral-700">
                {latestOrder.address.line1}
                {latestOrder.address.line2 ? `, ${latestOrder.address.line2}` : ''}
              </p>
              <p className="text-neutral-700">
                {latestOrder.address.city}, {latestOrder.address.state} –{' '}
                {latestOrder.address.pincode}
              </p>
              <p className="mt-1 text-xs font-medium text-neutral-600">
                Phone: +91 {latestOrder.address.phone}
              </p>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <PriceBreakdown
            totals={latestOrder.totals}
            appliedCoupon={latestOrder.coupon}
            title="Receipt summary"
          />

          <button
            type="button"
            onClick={handleDownloadReceipt}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white px-5 text-sm font-semibold text-neutral-900 transition-colors hover:border-neutral-900 hover:bg-neutral-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download receipt
          </button>

          <button
            type="button"
            onClick={handleContinueShopping}
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-800"
          >
            Continue shopping
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </aside>
      </div>
    </section>
  );
}

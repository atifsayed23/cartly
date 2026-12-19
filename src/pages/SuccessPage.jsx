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
import { getVariantImage } from '../utils/variantVisuals.js';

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
      <section className="mx-auto flex max-w-lg flex-col items-center justify-center border-2 border-dashed border-[#111317] bg-[#fbf7f0] px-6 py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center border-2 border-[#111317] bg-[#1ea7e1] text-[#111317]">
          <ShoppingBag className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1
          className="mt-5 text-3xl font-black uppercase tracking-tight text-[#111317]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          No recent order found
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Complete a checkout flow to view your order confirmation here.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[#111317] bg-[#111317] px-7 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#1ea7e1] hover:text-[#111317]"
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
    <section
      aria-labelledby="success-heading"
      className="animate-order-rise-up mx-auto max-w-3xl space-y-6"
    >
      {/* Animated receipt hero */}
      <div className="overflow-hidden border-2 border-[#111317] bg-[#fbf7f0] shadow-[6px_6px_0px_#1ea7e1]">
        <div className="stripe-cyan h-2 w-full" aria-hidden="true" />
        <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
            <span
              className="animate-success-ring absolute inset-0 rounded-full bg-[#1ea7e1]/40"
              aria-hidden="true"
            />
            <div className="animate-success-pop relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#111317] bg-[#1ea7e1] text-[#111317]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-10 w-10"
                aria-hidden="true"
              >
                <path
                  d="M5 13l4 4L19 7"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-success-check"
                />
              </svg>
            </div>
          </div>

          <p className="mt-5 inline-block bg-[#111317] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#1ea7e1]">
            Step 05 &middot; Order Confirmed
          </p>
          <h1
            id="success-heading"
            className="mt-3 text-4xl font-black uppercase leading-none tracking-tight text-[#111317] sm:text-5xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {isCod ? 'Order placed!' : 'Payment successful!'}
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-sm text-neutral-600">
            Thank you for shopping with Cartly. Your demo order is confirmed and queued for
            dispatch.
          </p>

          {/* Order ID ticket pill */}
          <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 border-2 border-dashed border-[#111317] bg-[#f2ebe0] px-4 py-2">
            <span className="font-mono text-[11px] font-bold uppercase text-neutral-600">
              Order ID:
            </span>
            <span className="font-mono text-sm font-bold text-[#111317]">{latestOrder.id}</span>
            <button
              type="button"
              onClick={handleCopyOrderId}
              aria-label={`Copy order ID ${latestOrder.id}`}
              className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full border border-[#111317] bg-[#fbf7f0] px-2.5 text-xs font-bold text-[#111317] hover:bg-[#1ea7e1]"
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

          {/* Metadata grid */}
          <dl className="mt-6 grid grid-cols-1 gap-3 border-t-2 border-[#111317] pt-6 text-left sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-neutral-200 bg-[#f2ebe0] p-3.5">
              <dt className="font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                {isCod ? 'Due on delivery' : 'Amount paid'}
              </dt>
              <dd className="mt-1 text-lg font-extrabold text-[#111317]">
                {formatINR(latestOrder.totals.total)}
              </dd>
            </div>

            <div className="border border-neutral-200 bg-[#f2ebe0] p-3.5">
              <dt className="font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                Payment method
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#111317] break-words">
                {latestOrder.paymentDetail}
              </dd>
            </div>

            <div className="border border-neutral-200 bg-[#f2ebe0] p-3.5">
              <dt className="font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                Date &amp; time
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#111317]">
                {formatOrderDateTime(latestOrder.placedAt)}
              </dd>
            </div>

            <div className="border-2 border-[#111317] bg-[#e2f1f6] p-3.5">
              <dt className="flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0b6f9d]">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Est. delivery
              </dt>
              <dd className="mt-1 text-sm font-extrabold text-[#111317]">
                {formatDeliveryDate(latestOrder.estimatedDelivery)}
              </dd>
            </div>
          </dl>

          {/* Signature barcode stamp */}
          <div className="mt-6 flex flex-col items-center gap-1.5 border-t border-dashed border-neutral-300 pt-5">
            <span className="barcode-strip h-8 w-52 max-w-full" aria-hidden="true" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-neutral-500">
              {latestOrder.id} &middot; VERIFIED
            </span>
          </div>
        </div>
      </div>

      {/* Items summary + Delivery address + Breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="space-y-5">
          <div className="border-2 border-[#111317] bg-[#fbf7f0] p-5">
            <h2
              className="flex items-center gap-2 text-xl font-black uppercase tracking-wide text-[#111317]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <Package className="h-4 w-4 text-[#0b6f9d]" aria-hidden="true" />
              Items summary ({latestOrder.totals.itemCount}{' '}
              {latestOrder.totals.itemCount === 1 ? 'item' : 'items'})
            </h2>

            <ul className="mt-4 divide-y divide-neutral-200">
              {latestOrder.items.map((item) => (
                <li key={item.key} className="flex items-center gap-3.5 py-3.5 first:pt-0 last:pb-0">
                  <img
                    src={getVariantImage(item.productId, item.variant, item.image)}
                    alt={`${item.brand} ${item.name} in ${item.variant}`}
                    className="h-16 w-14 shrink-0 border border-[#111317] bg-[#e8e0d2] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0b6f9d]">
                      {item.brand}
                    </p>
                    <p className="truncate text-sm font-bold text-[#111317]">{item.name}</p>
                    <p className="text-xs text-neutral-600">
                      {item.variantLabel}: {item.variant} &middot; Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 text-sm font-extrabold text-[#111317]">
                    {formatINR(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {latestOrder.address && (
            <div className="border-2 border-[#111317] bg-[#fbf7f0] p-5 text-sm">
              <h2
                className="flex items-center gap-2 text-xl font-black uppercase tracking-wide text-[#111317]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <MapPin className="h-4 w-4 text-[#0b6f9d]" aria-hidden="true" />
                Delivering to
              </h2>
              <p className="mt-3 font-bold text-[#111317]">
                {latestOrder.address.fullName}{' '}
                <span className="ml-1.5 bg-[#111317] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-white">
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
              <p className="mt-1 font-mono text-xs font-medium text-neutral-600">
                +91 {latestOrder.address.phone}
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
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#111317] bg-[#fbf7f0] px-5 text-xs font-bold uppercase tracking-wider text-[#111317] transition-colors hover:bg-[#e2f1f6]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download receipt
          </button>

          <button
            type="button"
            onClick={handleContinueShopping}
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#111317] bg-[#111317] px-5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#1ea7e1] hover:text-[#111317]"
          >
            Continue shopping
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </aside>
      </div>
    </section>
  );
}

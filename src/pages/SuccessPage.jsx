import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  MapPin,
  Package,
  RotateCcw,
  ShoppingBag,
  XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PriceBreakdown } from '../components/PriceBreakdown.jsx';
import { useCart } from '../context/cartContext.js';
import { formatINR } from '../utils/pricing.js';
import { getVariantImage } from '../utils/variantVisuals.js';

const CANCEL_WINDOW_MS = 2 * 60 * 1000; // 2-minute live cancellation window

const CANCEL_REASONS = [
  'Ordered by mistake',
  'Wrong size or color',
  'Want to apply a better coupon',
  'Changed my mind',
];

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

function formatCountdown(remainingMs) {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function buildReceiptText(order) {
  const isCancelled = order.status === 'cancelled';
  const lines = [
    'CARTLY — ORDER RECEIPT (DEMO)',
    '====================================',
    `Order ID:           ${order.id}`,
    `Status:             ${isCancelled ? 'CANCELLED' : 'CONFIRMED'}`,
    `Order Date & Time:  ${formatOrderDateTime(order.placedAt)}`,
    `Payment Method:     ${order.paymentDetail}`,
    isCancelled
      ? `Cancelled At:       ${formatOrderDateTime(order.cancelledAt)}`
      : `Estimated Delivery: ${formatDeliveryDate(order.estimatedDelivery)}`,
    ...(isCancelled && order.cancelReason ? [`Cancel Reason:      ${order.cancelReason}`] : []),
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
    `${isCancelled ? 'Order Total:        ' : 'Amount Paid:        '}${formatINR(order.totals.total)}`,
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
  const { latestOrder, clearBag, cancelOrder, reorderItems } = useCart();
  const [copiedId, setCopiedId] = useState(false);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [selectedReason, setSelectedReason] = useState(CANCEL_REASONS[0]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const copyTimerRef = useRef(null);

  const isCancelled = latestOrder?.status === 'cancelled';
  const placedMs = latestOrder ? new Date(latestOrder.placedAt).getTime() : 0;
  const remainingMs = latestOrder && !Number.isNaN(placedMs)
    ? Math.max(0, CANCEL_WINDOW_MS - (nowMs - placedMs))
    : 0;
  const canCancel = Boolean(latestOrder) && !isCancelled && remainingMs > 0;
  const cancelProgress = Math.min(100, Math.max(0, Math.round((remainingMs / CANCEL_WINDOW_MS) * 100)));

  useEffect(() => {
    if (!canCancel) return undefined;
    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [canCancel]);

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

  function handleConfirmCancel() {
    cancelOrder(latestOrder.id, selectedReason);
    setConfirmingCancel(false);
  }

  function handleReorder() {
    reorderItems(latestOrder.items);
    navigate('/bag');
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
      <div
        className={`overflow-hidden border-2 border-[#111317] bg-[#fbf7f0] ${
          isCancelled ? 'shadow-[6px_6px_0px_#dc2626]' : 'shadow-[6px_6px_0px_#1ea7e1]'
        }`}
      >
        <div
          className={`h-2 w-full ${isCancelled ? 'bg-red-600' : 'stripe-cyan'}`}
          aria-hidden="true"
        />
        <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
          {isCancelled ? (
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#111317] bg-red-100 text-red-700">
              <XCircle className="h-10 w-10" aria-hidden="true" />
            </div>
          ) : (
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
          )}

          <p
            className={`mt-5 inline-block px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest ${
              isCancelled ? 'bg-red-700 text-white' : 'bg-[#111317] text-[#1ea7e1]'
            }`}
          >
            {isCancelled ? 'Order Cancelled' : 'Step 05 · Order Confirmed'}
          </p>
          <h1
            id="success-heading"
            className="mt-3 text-4xl font-black uppercase leading-none tracking-tight text-[#111317] sm:text-5xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {isCancelled
              ? 'Order cancelled'
              : isCod
                ? 'Order placed!'
                : 'Payment successful!'}
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-sm text-neutral-600">
            {isCancelled
              ? isCod
                ? 'This Cash on Delivery order has been cancelled. No payment is due.'
                : `Your demo refund of ${formatINR(latestOrder.totals.total)} has been initiated to ${latestOrder.paymentDetail}.`
              : 'Thank you for shopping with Cartly. Your demo order is confirmed and queued for dispatch.'}
          </p>

          {isCancelled && latestOrder.cancelReason && (
            <p className="mx-auto mt-3 inline-block border border-red-300 bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-900">
              Reason: {latestOrder.cancelReason}
            </p>
          )}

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
                {isCancelled
                  ? isCod
                    ? 'Cancelled total'
                    : 'Refund initiated'
                  : isCod
                    ? 'Due on delivery'
                    : 'Amount paid'}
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
                {isCancelled ? 'Cancelled at' : 'Date & time'}
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#111317]">
                {formatOrderDateTime(isCancelled ? latestOrder.cancelledAt : latestOrder.placedAt)}
              </dd>
            </div>

            <div
              className={`border-2 border-[#111317] p-3.5 ${
                isCancelled ? 'bg-red-50' : 'bg-[#e2f1f6]'
              }`}
            >
              <dt
                className={`flex items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                  isCancelled ? 'text-red-800' : 'text-[#0b6f9d]'
                }`}
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {isCancelled ? 'Delivery status' : 'Est. delivery'}
              </dt>
              <dd className="mt-1 text-sm font-extrabold text-[#111317]">
                {isCancelled ? 'Cancelled' : formatDeliveryDate(latestOrder.estimatedDelivery)}
              </dd>
            </div>
          </dl>

          {/* Signature barcode stamp */}
          <div className="mt-6 flex flex-col items-center gap-1.5 border-t border-dashed border-neutral-300 pt-5">
            <span
              className={`h-8 w-52 max-w-full ${
                isCancelled ? 'barcode-strip-muted' : 'barcode-strip'
              }`}
              aria-hidden="true"
            />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.28em] text-neutral-500">
              {latestOrder.id} &middot; {isCancelled ? 'CANCELLED' : 'VERIFIED'}
            </span>
          </div>
        </div>
      </div>

      {/* Live timed order cancellation window */}
      {!isCancelled && (
        <div
          className={`border-2 border-[#111317] p-5 ${
            canCancel ? 'bg-[#fbf7f0]' : 'bg-[#e8e0d2]'
          }`}
          role="region"
          aria-label="Order cancellation window"
        >
          {canCancel ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#0b6f9d]" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-[#111317]">
                      Changed your mind? You can cancel this order
                    </p>
                    <p className="text-xs text-neutral-600">
                      Cancellation window closes in{' '}
                      <strong className="font-mono text-[#111317]" aria-live="off">
                        {formatCountdown(remainingMs)}
                      </strong>{' '}
                      before dispatch processing begins.
                    </p>
                  </div>
                </div>

                {!confirmingCancel && (
                  <button
                    type="button"
                    onClick={() => setConfirmingCancel(true)}
                    className="inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-2 border-red-600 bg-[#fbf7f0] px-4 text-xs font-bold uppercase tracking-wider text-red-700 transition-colors hover:bg-red-600 hover:text-white"
                  >
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                    Cancel order
                  </button>
                )}
              </div>

              {/* Countdown progress bar */}
              <div
                className="h-2 w-full overflow-hidden border border-[#111317] bg-[#f2ebe0]"
                role="progressbar"
                aria-valuenow={cancelProgress}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Remaining cancellation window"
              >
                <div
                  className={`h-full transition-all duration-1000 linear ${
                    remainingMs < 30000 ? 'bg-red-600' : 'bg-[#1ea7e1]'
                  }`}
                  style={{ width: `${cancelProgress}%` }}
                />
              </div>

              {confirmingCancel && (
                <div className="space-y-3 border-2 border-red-300 bg-red-50 p-4">
                  <p className="text-sm font-bold text-red-950">
                    Confirm cancellation for {latestOrder.id}
                  </p>
                  <div>
                    <label
                      htmlFor="cancel-reason-select"
                      className="mb-1 block font-mono text-[11px] font-bold uppercase tracking-wider text-red-900"
                    >
                      Reason (optional)
                    </label>
                    <select
                      id="cancel-reason-select"
                      value={selectedReason}
                      onChange={(e) => setSelectedReason(e.target.value)}
                      className="min-h-10 w-full cursor-pointer border border-red-300 bg-[#fbf7f0] px-3 text-sm text-[#111317]"
                    >
                      {CANCEL_REASONS.map((reason) => (
                        <option key={reason} value={reason}>
                          {reason}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleConfirmCancel}
                      className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full bg-red-700 px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-red-800"
                    >
                      Yes, cancel order
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingCancel(false)}
                      className="inline-flex min-h-10 cursor-pointer items-center rounded-full border-2 border-[#111317] bg-[#fbf7f0] px-5 text-xs font-bold uppercase tracking-wider text-[#111317] hover:bg-[#e2f1f6]"
                    >
                      Keep order
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2.5 text-sm font-medium text-neutral-700">
              <Clock className="h-4 w-4 shrink-0 text-neutral-500" aria-hidden="true" />
              <span>
                The 2-minute cancellation window has closed. Your order is now locked for dispatch.
              </span>
            </div>
          )}
        </div>
      )}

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
                {isCancelled ? 'Delivery address' : 'Delivering to'}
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

          {isCancelled && (
            <button
              type="button"
              onClick={handleReorder}
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#111317] bg-[#1ea7e1] px-5 text-xs font-bold uppercase tracking-wider text-[#111317] transition-colors hover:bg-[#111317] hover:text-white"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reorder items
            </button>
          )}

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

import { Tag } from 'lucide-react';
import { DELIVERY_FEE, formatINR } from '../utils/pricing.js';

export function PriceBreakdown({ totals, appliedCoupon = null, title = 'Price details' }) {
  const {
    itemCount,
    mrpTotal,
    productDiscount,
    couponDiscount,
    deliveryFee,
    isFreeDelivery,
    total,
    totalSavings,
  } = totals;

  return (
    <div className="border-2 border-[#111317] bg-[#fbf7f0] p-5">
      <div className="flex items-baseline justify-between border-b border-neutral-200 pb-3">
        <h2
          className="text-xl font-black uppercase tracking-wide text-[#111317]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {title}
        </h2>
        <span className="font-mono text-xs uppercase text-neutral-500">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-neutral-600">Total MRP</dt>
          <dd className="font-semibold text-[#111317]">{formatINR(mrpTotal)}</dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-neutral-600">Discount on MRP</dt>
          <dd className="font-semibold text-emerald-700">
            {productDiscount > 0 ? `−${formatINR(productDiscount)}` : formatINR(0)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="flex items-center gap-1.5 text-neutral-600">
            <span>Coupon discount</span>
            {appliedCoupon && couponDiscount > 0 && (
              <span className="bg-[#1ea7e1] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#111317]">
                {appliedCoupon.code}
              </span>
            )}
          </dt>
          <dd className={couponDiscount > 0 ? 'font-semibold text-emerald-700' : 'text-neutral-500'}>
            {couponDiscount > 0 ? `−${formatINR(couponDiscount)}` : formatINR(0)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4">
          <dt className="text-neutral-600">Delivery fee</dt>
          <dd className="flex items-center gap-1.5 font-semibold">
            {isFreeDelivery ? (
              <>
                <span className="text-xs text-neutral-400 line-through">
                  {formatINR(DELIVERY_FEE)}
                </span>
                <span className="text-emerald-700">FREE</span>
              </>
            ) : (
              <span className="text-[#111317]">{formatINR(deliveryFee)}</span>
            )}
          </dd>
        </div>

        <div className="border-t-2 border-[#111317] pt-3">
          <div className="flex items-center justify-between gap-4 text-base font-bold text-[#111317]">
            <dt className="uppercase tracking-wide">Amount payable</dt>
            <dd className="text-lg">{formatINR(total)}</dd>
          </div>
        </div>
      </dl>

      {totalSavings > 0 && (
        <div className="mt-4 flex items-start gap-2 bg-[#e2f1f6] px-3.5 py-2.5 text-xs font-bold text-[#111317]">
          <Tag className="mt-0.5 h-4 w-4 shrink-0 text-[#0b6f9d]" aria-hidden="true" />
          <span>
            You&apos;re saving {formatINR(totalSavings)} on this order
            {isFreeDelivery && (
              <span className="mt-0.5 block font-normal text-neutral-600">
                Includes {formatINR(DELIVERY_FEE)} free delivery savings
              </span>
            )}
          </span>
        </div>
      )}
    </div>
  );
}

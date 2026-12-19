import { Minus, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MAX_ITEM_QUANTITY } from '../utils/bagHelpers.js';
import { formatINR, getDiscountPercent } from '../utils/pricing.js';
import { getVariantImageStyle } from '../utils/variantVisuals.js';

export function BagItemCard({
  item,
  variants = [],
  onQuantityChange,
  onVariantChange,
  onRemove,
}) {
  const linePrice = item.price * item.quantity;
  const lineMrp = (item.mrp ?? item.price) * item.quantity;
  const discountPercent = getDiscountPercent(item.mrp, item.price);
  const availableVariants = variants.length > 0 ? variants : [item.variant];
  const variantSelectId = `bag-variant-${item.key}`;

  return (
    <article className="flex flex-col gap-4 border-2 border-[#111317] bg-[#fbf7f0] p-4 sm:flex-row">
      <Link
        to={`/product/${item.productId}`}
        aria-label={`View details for ${item.brand} ${item.name}`}
        className="relative block h-36 w-full shrink-0 overflow-hidden border border-[#111317] bg-[#e8e0d2] sm:h-32 sm:w-28"
      >
        <img
          src={item.image}
          alt={`${item.brand} ${item.name} in ${item.variant}`}
          style={getVariantImageStyle(item.productId, item.variant)}
          className="h-full w-full object-cover transition-[transform,filter] duration-300 hover:scale-105"
        />
        {discountPercent > 0 && (
          <span className="absolute right-0 bottom-0 bg-[#1ea7e1] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#111317]">
            −{discountPercent}%
          </span>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0b6f9d]">
              {item.brand}
            </p>
            <h2 className="mt-0.5 text-base font-bold leading-snug text-[#111317]">
              <Link to={`/product/${item.productId}`} className="hover:text-[#0b6f9d] hover:underline">
                {item.name}
              </Link>
            </h2>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="text-base font-extrabold text-[#111317]">{formatINR(linePrice)}</span>
              {lineMrp > linePrice && (
                <>
                  <span className="text-sm text-neutral-500 line-through">
                    <span className="sr-only">MRP </span>
                    {formatINR(lineMrp)}
                  </span>
                  <span className="text-xs font-bold text-emerald-700">
                    {discountPercent}% off
                  </span>
                </>
              )}
              {item.quantity > 1 && (
                <span className="text-xs text-neutral-500">
                  ({formatINR(item.price)} each)
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.key)}
            aria-label={`Remove ${item.name} (${item.variant}) from bag`}
            className="inline-flex min-h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center border border-transparent text-neutral-500 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2">
            <label
              htmlFor={variantSelectId}
              className="font-mono text-[11px] font-bold uppercase text-neutral-600"
            >
              {item.variantLabel || 'Variant'}:
            </label>
            <select
              id={variantSelectId}
              value={item.variant}
              onChange={(e) => onVariantChange(item.key, e.target.value)}
              className="min-h-10 cursor-pointer border border-[#111317] bg-[#fbf7f0] px-2.5 text-xs font-bold text-[#111317] hover:bg-[#e2f1f6]"
            >
              {availableVariants.map((variant) => (
                <option key={variant} value={variant}>
                  {variant}
                </option>
              ))}
            </select>
          </div>

          <div
            className="inline-flex items-center border-2 border-[#111317] bg-[#fbf7f0]"
            role="group"
            aria-label={`Quantity controls for ${item.name} (${item.variant})`}
          >
            <button
              type="button"
              onClick={() => onQuantityChange(item.key, item.quantity - 1)}
              disabled={item.quantity <= 1}
              aria-label={`Decrease quantity of ${item.name} (${item.variant})`}
              className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center text-[#111317] transition-colors hover:bg-[#e2f1f6] disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-transparent"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <span
              className="min-w-8 border-x border-neutral-200 px-1 text-center font-mono text-sm font-bold text-[#111317]"
              aria-live="polite"
            >
              {item.quantity}
            </span>
            <button
              type="button"
              onClick={() => onQuantityChange(item.key, item.quantity + 1)}
              disabled={item.quantity >= MAX_ITEM_QUANTITY}
              aria-label={`Increase quantity of ${item.name} (${item.variant})`}
              className="inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center text-[#111317] transition-colors hover:bg-[#e2f1f6] disabled:cursor-not-allowed disabled:text-neutral-300 disabled:hover:bg-transparent"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

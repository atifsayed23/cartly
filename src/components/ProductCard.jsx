import { Check, Plus, Star } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { flyImageToBag } from '../utils/flyToBag.js';
import { formatINR, getDiscountPercent } from '../utils/pricing.js';
import {
  getVariantImage,
  getVariantVisual,
  preloadProductVariants,
} from '../utils/variantVisuals.js';

export function ProductCard({ product, onAddToBag }) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [justAdded, setJustAdded] = useState(false);
  const timerRef = useRef(null);
  const imgRef = useRef(null);

  const discountPercent = getDiscountPercent(product.mrp, product.price);
  const activeVisual = getVariantVisual(product.id, selectedVariant);
  const displayImage = getVariantImage(product.id, selectedVariant, product.image);
  const hasColorVariants = product.variantLabel !== 'Size' && Boolean(activeVisual);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  function handleAdd() {
    setJustAdded(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setJustAdded(false), 1600);

    flyImageToBag({
      sourceEl: imgRef.current,
      imageSrc: displayImage,
      onArrive: () => onAddToBag(product, selectedVariant),
    });
  }

  return (
    <article
      onMouseEnter={() => preloadProductVariants(product.id)}
      onFocus={() => preloadProductVariants(product.id)}
      className="group flex flex-col border-2 border-[#111317] bg-[#fbf7f0] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0px_#1ea7e1]"
    >
      <Link
        to={`/product/${product.id}`}
        aria-label={`View details for ${product.brand} ${product.name}`}
        className="relative block aspect-square w-full overflow-hidden border-b-2 border-[#111317] bg-[#e8e0d2]"
      >
        {hasColorVariants ? (
          <div ref={imgRef} className="relative h-full w-full">
            {product.variants.map((variant) => {
              const isCurrent = variant === selectedVariant;
              const src = getVariantImage(product.id, variant, product.image);
              return (
                <img
                  key={variant}
                  src={src}
                  alt={isCurrent ? `${product.brand} ${product.name} in ${variant}` : ''}
                  aria-hidden={!isCurrent}
                  decoding="async"
                  className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-200 group-hover:scale-105 ${
                    isCurrent ? 'z-[1] opacity-100' : 'pointer-events-none z-0 opacity-0'
                  }`}
                />
              );
            })}
          </div>
        ) : (
          <img
            ref={imgRef}
            src={displayImage}
            alt={`${product.brand} ${product.name} in ${selectedVariant}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
        {product.badge && (
          <span className="absolute top-2.5 left-2.5 z-[2] bg-[#111317] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-white">
            {product.badge}
          </span>
        )}
        {discountPercent > 0 && (
          <span className="absolute right-0 bottom-0 z-[2] bg-[#1ea7e1] px-2.5 py-1 font-mono text-xs font-bold text-[#111317]">
            −{discountPercent}%
          </span>
        )}
        {activeVisual && (
          <span className="absolute bottom-2 left-2 z-[2] inline-flex items-center gap-1.5 border border-[#111317] bg-[#fbf7f0]/95 px-2 py-0.5 font-mono text-[10px] font-bold text-[#111317]">
            <span
              className="h-2.5 w-2.5 rounded-full border border-[#111317]/60"
              style={{ backgroundColor: activeVisual.swatch }}
              aria-hidden="true"
            />
            {selectedVariant}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-center justify-between gap-2">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#0b6f9d]">
            {product.brand}
          </p>
          <p
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#111317]"
            aria-label={`Rated ${product.rating} out of 5 from ${product.reviewCount} reviews`}
          >
            <Star className="h-3.5 w-3.5 fill-[#1ea7e1] text-[#111317]" aria-hidden="true" />
            <span>{product.rating.toFixed(1)}</span>
          </p>
        </div>

        <h2 className="mt-1 line-clamp-2 text-base font-bold leading-snug text-[#111317]">
          <Link to={`/product/${product.id}`} className="hover:text-[#0b6f9d] hover:underline">
            {product.name}
          </Link>
        </h2>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <span className="text-lg font-extrabold text-[#111317]">{formatINR(product.price)}</span>
          {product.mrp > product.price && (
            <>
              <span className="text-sm text-neutral-500 line-through">
                <span className="sr-only">MRP </span>
                {formatINR(product.mrp)}
              </span>
              <span className="text-xs font-bold text-emerald-700">
                {discountPercent}% off
              </span>
            </>
          )}
        </div>

        <div className="mt-3">
          <p
            id={`variant-label-${product.id}`}
            className="mb-1.5 font-mono text-[11px] font-bold uppercase tracking-wide text-neutral-600"
          >
            {product.variantLabel}: <span className="text-[#111317]">{selectedVariant}</span>
          </p>
          <div
            role="group"
            aria-labelledby={`variant-label-${product.id}`}
            className="flex flex-wrap gap-1.5"
          >
            {product.variants.map((variant) => {
              const isSelected = variant === selectedVariant;
              const visual = getVariantVisual(product.id, variant);
              return (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  aria-pressed={isSelected}
                  className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 border px-2.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? 'border-[#111317] bg-[#1ea7e1] text-[#111317]'
                      : 'border-neutral-300 bg-[#fbf7f0] text-[#111317] hover:border-[#111317]'
                  }`}
                >
                  {visual && (
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full border border-[#111317]/60"
                      style={{ backgroundColor: visual.swatch }}
                      aria-hidden="true"
                    />
                  )}
                  <span>{variant}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          disabled={!product.inStock}
          className={`mt-3.5 inline-flex min-h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#111317] px-4 text-xs font-bold uppercase tracking-wider transition-colors disabled:cursor-not-allowed disabled:border-neutral-300 disabled:bg-neutral-200 disabled:text-neutral-500 ${
            justAdded
              ? 'bg-[#1ea7e1] text-[#111317]'
              : 'bg-[#111317] text-white hover:bg-[#1ea7e1] hover:text-[#111317]'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              Added to bag
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add to bag
            </>
          )}
        </button>
      </div>
    </article>
  );
}

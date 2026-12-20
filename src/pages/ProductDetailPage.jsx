import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Star,
  Truck,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCart } from '../context/cartContext.js';
import {
  HIGHLIGHTS_BY_PRODUCT,
  REVIEWS_BY_PRODUCT,
  SIZE_CHARTS,
  suggestClothingSize,
  suggestFootwearSize,
} from '../data/productDetails.js';
import { PRODUCTS } from '../data/products.js';
import { getEstimatedDeliveryDate } from '../utils/bagHelpers.js';
import { flyImageToBag } from '../utils/flyToBag.js';
import { formatINR, FREE_DELIVERY_THRESHOLD, getDiscountPercent } from '../utils/pricing.js';
import {
  getVariantImage,
  getVariantVisual,
  preloadProductVariants,
} from '../utils/variantVisuals.js';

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

function getDeliveryDaysForPincode(pincode) {
  if (!/^\d{6}$/.test(pincode)) return 4;
  // Faster mocked ETA for major metro postal zones (Delhi/NCR, Mumbai, Bengaluru, Chennai)
  if (['1', '4', '5', '6'].includes(pincode[0])) return 3;
  return 5;
}

export function ProductDetailPage() {
  const { productId } = useParams();
  const product = useMemo(
    () => PRODUCTS.find((p) => p.id === productId) ?? null,
    [productId]
  );

  // Use a keyed inner view so changing productId cleanly resets local state without setState in useEffect.
  return <ProductDetailContent key={product?.id ?? 'not-found'} product={product} />;
}

function ProductDetailContent({ product }) {
  const { addToBag, selectedAddress } = useCart();

  const [selectedVariant, setSelectedVariant] = useState(product?.variants[0] ?? '');
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  // Suggested size interactive inputs
  const [heightCm, setHeightCm] = useState(172);
  const [weightKg, setWeightKg] = useState(68);
  const [footLengthCm, setFootLengthCm] = useState(26.3);

  // Pincode delivery checker
  const initialPin = selectedAddress?.pincode ?? '560038';
  const [pincodeInput, setPincodeInput] = useState(initialPin);
  const [checkedPincode, setCheckedPincode] = useState(initialPin);
  const [pincodeError, setPincodeError] = useState('');

  const addTimerRef = useRef(null);
  const imgRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (product?.id) preloadProductVariants(product.id);
  }, [product?.id]);

  useEffect(() => {
    return () => {
      if (addTimerRef.current) clearTimeout(addTimerRef.current);
    };
  }, []);

  if (!product) {
    return (
      <section className="mx-auto flex max-w-lg flex-col items-center justify-center border-2 border-dashed border-[#111317] bg-[#fbf7f0] px-6 py-20 text-center">
        <h1
          className="text-3xl font-black uppercase tracking-tight text-[#111317]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Product not found
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          This item might have been moved or removed from Drop 01.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[#111317] bg-[#111317] px-7 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#1ea7e1] hover:text-[#111317]"
        >
          Back to shop
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    );
  }

  const discountPercent = getDiscountPercent(product.mrp, product.price);
  const activeVisual = getVariantVisual(product.id, selectedVariant);
  const displayImage = getVariantImage(product.id, selectedVariant, product.image);
  const hasColorVariants = product.variantLabel !== 'Size' && Boolean(activeVisual);
  const highlights = HIGHLIGHTS_BY_PRODUCT[product.id] ?? [];
  const reviews = REVIEWS_BY_PRODUCT[product.id] ?? [];
  const sizeChart = SIZE_CHARTS[product.category];
  const isClothing = product.category === 'Clothing';
  const isFootwear = product.category === 'Footwear';
  const isSizedCategory = isClothing || isFootwear;

  const suggestedSize = isClothing
    ? suggestClothingSize(heightCm, weightKg)
    : isFootwear
      ? suggestFootwearSize(footLengthCm)
      : product.variants[0];

  const deliveryDays = getDeliveryDaysForPincode(checkedPincode);
  const estimatedDelivery = formatDeliveryDate(getEstimatedDeliveryDate(new Date(), deliveryDays));
  const qualifiesFreeDelivery = product.price * quantity > FREE_DELIVERY_THRESHOLD;

  const relatedProducts = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  );

  // Build star distribution from mocked reviews (scaled cleanly for visual chart)
  const starCounts = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => r.rating === stars).length;
    const pct = reviews.length ? Math.round((count / reviews.length) * 100) : 0;
    return { stars, count, pct };
  });

  function handleAddToBag() {
    setJustAdded(true);
    if (addTimerRef.current) clearTimeout(addTimerRef.current);
    addTimerRef.current = setTimeout(() => setJustAdded(false), 1800);

    flyImageToBag({
      sourceEl: imgRef.current,
      imageSrc: displayImage,
      onArrive: () => addToBag(product, selectedVariant, quantity),
    });
  }

  function handleCheckPincode(e) {
    e.preventDefault();
    const cleaned = pincodeInput.replace(/\D/g, '').slice(0, 6);
    if (!/^\d{6}$/.test(cleaned)) {
      setPincodeError('Enter a valid 6-digit Indian pincode.');
      return;
    }
    setPincodeError('');
    setCheckedPincode(cleaned);
  }

  return (
    <div className="space-y-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider text-neutral-600">
        <Link
          to="/"
          className="inline-flex min-h-9 items-center gap-1.5 font-bold text-[#111317] hover:text-[#0b6f9d]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to shop
        </Link>
        <span aria-hidden="true">/</span>
        <span>{product.category}</span>
        <span aria-hidden="true">/</span>
        <span className="truncate font-bold text-[#111317]">{product.name}</span>
      </nav>

      {/* Main 2-column product section */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start">
        {/* Left: Product image + trust badges */}
        <div className="space-y-4 lg:sticky lg:top-24">
          <div className="relative aspect-square w-full overflow-hidden border-2 border-[#111317] bg-[#fbf7f0] shadow-[6px_6px_0px_#1ea7e1]">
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
                      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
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
                className="h-full w-full object-cover"
              />
            )}
            {product.badge && (
              <span className="absolute top-3 left-3 z-[2] bg-[#111317] px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-white">
                {product.badge}
              </span>
            )}
            {discountPercent > 0 && (
              <span className="absolute right-0 bottom-0 z-[2] bg-[#1ea7e1] px-3.5 py-1.5 font-mono text-sm font-bold text-[#111317]">
                −{discountPercent}% OFF
              </span>
            )}
            {activeVisual && (
              <span className="absolute bottom-3 left-3 z-[2] inline-flex items-center gap-2 border-2 border-[#111317] bg-[#fbf7f0]/95 px-2.5 py-1 font-mono text-xs font-bold text-[#111317]">
                <span
                  className="h-3 w-3 rounded-full border border-[#111317]/60"
                  style={{ backgroundColor: activeVisual.swatch }}
                  aria-hidden="true"
                />
                {selectedVariant}
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="border border-[#111317] bg-[#fbf7f0] p-3">
              <Truck className="mx-auto h-4 w-4 text-[#0b6f9d]" aria-hidden="true" />
              <p className="mt-1 font-mono text-[10px] font-bold uppercase text-[#111317]">
                Free &gt; ₹999
              </p>
            </div>
            <div className="border border-[#111317] bg-[#fbf7f0] p-3">
              <CheckCircle2 className="mx-auto h-4 w-4 text-[#0b6f9d]" aria-hidden="true" />
              <p className="mt-1 font-mono text-[10px] font-bold uppercase text-[#111317]">
                7-Day Returns
              </p>
            </div>
            <div className="border border-[#111317] bg-[#fbf7f0] p-3">
              <ShieldCheck className="mx-auto h-4 w-4 text-[#0b6f9d]" aria-hidden="true" />
              <p className="mt-1 font-mono text-[10px] font-bold uppercase text-[#111317]">
                100% Authentic
              </p>
            </div>
          </div>
        </div>

        {/* Right: Info, variant picker, suggested size, delivery, add to bag */}
        <div className="space-y-6">
          <div className="border-2 border-[#111317] bg-[#fbf7f0] p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#0b6f9d]">
                {product.brand} &middot; {product.category}
              </p>
              <a
                href="#reviews"
                className="inline-flex items-center gap-1.5 border border-[#111317] bg-[#f2ebe0] px-2.5 py-1 text-xs font-bold text-[#111317] hover:bg-[#e2f1f6]"
              >
                <Star className="h-3.5 w-3.5 fill-[#1ea7e1] text-[#111317]" aria-hidden="true" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="font-normal text-neutral-600">({product.reviewCount})</span>
              </a>
            </div>

            <h1
              className="mt-2.5 text-4xl font-black uppercase leading-none tracking-tight text-[#111317] sm:text-5xl"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {product.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-3xl font-extrabold text-[#111317]">
                {formatINR(product.price)}
              </span>
              {product.mrp > product.price && (
                <>
                  <span className="text-lg text-neutral-500 line-through">
                    <span className="sr-only">MRP </span>
                    {formatINR(product.mrp)}
                  </span>
                  <span className="bg-[#1ea7e1] px-2 py-0.5 font-mono text-xs font-bold text-[#111317]">
                    {discountPercent}% OFF
                  </span>
                </>
              )}
            </div>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-wider text-emerald-700">
              Inclusive of all taxes
            </p>

            <p className="mt-4 text-sm leading-relaxed text-neutral-700">{product.description}</p>

            {/* Variant picker */}
            <div className="mt-5 border-t border-neutral-200 pt-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <p
                  id="pdp-variant-label"
                  className="font-mono text-xs font-bold uppercase tracking-wider text-[#111317]"
                >
                  Select {product.variantLabel}:{' '}
                  <span className="text-[#0b6f9d]">{selectedVariant}</span>
                </p>
                <a
                  href="#size-chart"
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#0b6f9d] underline underline-offset-4 hover:text-[#111317]"
                >
                  <Ruler className="h-3.5 w-3.5" aria-hidden="true" />
                  {isSizedCategory ? 'Size chart' : 'Dimensions'}
                </a>
              </div>

              <div
                role="group"
                aria-labelledby="pdp-variant-label"
                className="flex flex-wrap gap-2"
              >
                {product.variants.map((variant) => {
                  const isSelected = variant === selectedVariant;
                  const isRecommended = isSizedCategory && variant === suggestedSize;
                  const visual = getVariantVisual(product.id, variant);
                  return (
                    <button
                      key={variant}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      aria-pressed={isSelected}
                      className={`relative inline-flex min-h-11 min-w-14 cursor-pointer items-center justify-center gap-2 border-2 px-4 text-sm font-bold transition-colors ${
                        isSelected
                          ? 'border-[#111317] bg-[#1ea7e1] text-[#111317]'
                          : 'border-neutral-300 bg-[#fbf7f0] text-[#111317] hover:border-[#111317]'
                      }`}
                    >
                      {visual && (
                        <span
                          className="h-3 w-3 shrink-0 rounded-full border border-[#111317]/60"
                          style={{ backgroundColor: visual.swatch }}
                          aria-hidden="true"
                        />
                      )}
                      <span>{variant}</span>
                      {isRecommended && !isSelected && (
                        <span
                          className="absolute -top-1.5 -right-1.5 h-3 w-3 rounded-full border border-[#111317] bg-[#1ea7e1]"
                          title="Suggested size"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Qty + Add to Bag */}
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <div
                className="inline-flex items-center self-start border-2 border-[#111317] bg-[#fbf7f0]"
                role="group"
                aria-label="Select quantity"
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                  className="inline-flex min-h-12 min-w-11 cursor-pointer items-center justify-center text-[#111317] hover:bg-[#e2f1f6] disabled:cursor-not-allowed disabled:text-neutral-300"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="min-w-9 border-x border-neutral-200 text-center font-mono text-sm font-bold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(5, q + 1))}
                  disabled={quantity >= 5}
                  aria-label="Increase quantity"
                  className="inline-flex min-h-12 min-w-11 cursor-pointer items-center justify-center text-[#111317] hover:bg-[#e2f1f6] disabled:cursor-not-allowed disabled:text-neutral-300"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToBag}
                className={`inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#111317] px-6 text-xs font-bold uppercase tracking-wider transition-colors ${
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
                    Add to bag &middot; {formatINR(product.price * quantity)}
                  </>
                )}
              </button>
            </div>

            {justAdded && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 bg-[#e2f1f6] px-3.5 py-2.5 text-xs font-bold text-[#111317]">
                <span>
                  Added {quantity} &times; {product.name} ({selectedVariant})
                </span>
                <Link
                  to="/bag"
                  className="inline-flex items-center gap-1 underline underline-offset-4 hover:text-[#0b6f9d]"
                >
                  Go to bag
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>

          {/* Suggested Size Card */}
          <div className="border-2 border-[#111317] bg-[#fbf7f0] p-5">
            <div className="flex items-center justify-between gap-2">
              <h2
                className="flex items-center gap-2 text-2xl font-black uppercase tracking-tight text-[#111317]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                <Ruler className="h-5 w-5 text-[#0b6f9d]" aria-hidden="true" />
                Suggested {isSizedCategory ? 'size' : 'pick'}
              </h2>
              <span className="bg-[#1ea7e1] px-2.5 py-0.5 font-mono text-xs font-bold text-[#111317]">
                {isSizedCategory ? `Try ${suggestedSize}` : 'One Size Fits Most'}
              </span>
            </div>

            {isClothing && (
              <div className="mt-4 space-y-4">
                <p className="text-xs text-neutral-600">
                  Adjust your height and weight for an instant fit suggestion:
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="fit-height"
                      className="flex justify-between font-mono text-xs font-bold text-[#111317]"
                    >
                      <span>Height</span>
                      <span>{heightCm} cm</span>
                    </label>
                    <input
                      id="fit-height"
                      type="range"
                      min={150}
                      max={198}
                      value={heightCm}
                      onChange={(e) => setHeightCm(Number(e.target.value))}
                      className="mt-2 w-full accent-[#1ea7e1]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="fit-weight"
                      className="flex justify-between font-mono text-xs font-bold text-[#111317]"
                    >
                      <span>Weight</span>
                      <span>{weightKg} kg</span>
                    </label>
                    <input
                      id="fit-weight"
                      type="range"
                      min={45}
                      max={105}
                      value={weightKg}
                      onChange={(e) => setWeightKg(Number(e.target.value))}
                      className="mt-2 w-full accent-[#1ea7e1]"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-[#1ea7e1] bg-[#f2ebe0] px-3.5 py-2.5 text-sm">
                  <span>
                    Recommended size: <strong className="text-[#111317]">{suggestedSize}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedVariant(suggestedSize)}
                    className="min-h-8 cursor-pointer rounded-full border border-[#111317] bg-[#fbf7f0] px-3 text-xs font-bold uppercase tracking-wider text-[#111317] hover:bg-[#1ea7e1]"
                  >
                    {selectedVariant === suggestedSize ? 'Selected' : `Select ${suggestedSize}`}
                  </button>
                </div>
              </div>
            )}

            {isFootwear && (
              <div className="mt-4 space-y-4">
                <p className="text-xs text-neutral-600">
                  Slide to your foot length (heel to longest toe) for the best UK fit:
                </p>
                <div>
                  <label
                    htmlFor="fit-foot"
                    className="flex justify-between font-mono text-xs font-bold text-[#111317]"
                  >
                    <span>Foot length</span>
                    <span>{footLengthCm.toFixed(1)} cm</span>
                  </label>
                  <input
                    id="fit-foot"
                    type="range"
                    min={24.5}
                    max={28.5}
                    step={0.1}
                    value={footLengthCm}
                    onChange={(e) => setFootLengthCm(Number(e.target.value))}
                    className="mt-2 w-full accent-[#1ea7e1]"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-l-4 border-[#1ea7e1] bg-[#f2ebe0] px-3.5 py-2.5 text-sm">
                  <span>
                    Recommended size: <strong className="text-[#111317]">{suggestedSize}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedVariant(suggestedSize)}
                    className="min-h-8 cursor-pointer rounded-full border border-[#111317] bg-[#fbf7f0] px-3 text-xs font-bold uppercase tracking-wider text-[#111317] hover:bg-[#1ea7e1]"
                  >
                    {selectedVariant === suggestedSize ? 'Selected' : `Select ${suggestedSize}`}
                  </button>
                </div>
              </div>
            )}

            {!isSizedCategory && (
              <p className="mt-3 text-sm text-neutral-700">
                This {product.category.toLowerCase()} item comes in a universal everyday fit across
                all {product.variantLabel.toLowerCase()} options. Most shoppers pick{' '}
                <strong className="text-[#111317]">{product.variants[0]}</strong>.
              </p>
            )}
          </div>

          {/* Expected delivery date + pincode checker */}
          <div className="border-2 border-[#111317] bg-[#fbf7f0] p-5">
            <h2
              className="flex items-center gap-2 text-2xl font-black uppercase tracking-tight text-[#111317]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              <Truck className="h-5 w-5 text-[#0b6f9d]" aria-hidden="true" />
              Expected delivery
            </h2>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-l-4 border-[#1ea7e1] bg-[#e2f1f6] px-4 py-3">
              <div>
                <p className="text-sm font-bold text-[#111317]">
                  Delivery by {estimatedDelivery}
                </p>
                <p className="text-xs text-neutral-700">
                  {qualifiesFreeDelivery
                    ? 'FREE delivery included for this selection'
                    : '₹49 delivery fee (free above ₹999)'}{' '}
                  &middot; COD eligible under ₹5,000
                </p>
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#111317]">
                <MapPin className="h-3.5 w-3.5 text-[#0b6f9d]" aria-hidden="true" />
                {checkedPincode}
              </span>
            </div>

            <form onSubmit={handleCheckPincode} noValidate className="mt-3 flex gap-2">
              <label htmlFor="pdp-pincode" className="sr-only">
                Check delivery pincode
              </label>
              <input
                id="pdp-pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => {
                  setPincodeInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                  if (pincodeError) setPincodeError('');
                }}
                placeholder="Enter 6-digit pincode"
                className={`min-h-10 flex-1 border px-3 font-mono text-xs text-[#111317] ${
                  pincodeError ? 'border-red-600' : 'border-neutral-300 focus:border-[#111317]'
                }`}
              />
              <button
                type="submit"
                className="min-h-10 cursor-pointer rounded-full border-2 border-[#111317] bg-[#111317] px-4 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#1ea7e1] hover:text-[#111317]"
              >
                Check
              </button>
            </form>
            {pincodeError && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                {pincodeError}
              </p>
            )}
          </div>

          {/* Product Highlights */}
          {highlights.length > 0 && (
            <div className="border-2 border-[#111317] bg-[#fbf7f0] p-5">
              <h2
                className="text-2xl font-black uppercase tracking-tight text-[#111317]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Product highlights
              </h2>
              <ul className="mt-3 space-y-2 text-sm text-neutral-700">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span
                      className="mt-1.5 h-2 w-2 shrink-0 bg-[#1ea7e1]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Size Chart / Spec Guide */}
      {sizeChart && (
        <section id="size-chart" className="border-2 border-[#111317] bg-[#fbf7f0] p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0b6f9d]">
                Fit Reference
              </p>
              <h2
                className="mt-1 text-3xl font-black uppercase tracking-tight text-[#111317]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {sizeChart.title}
              </h2>
              <p className="mt-1 text-sm text-neutral-600">{sizeChart.subtitle}</p>
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[420px] border-collapse text-left text-sm">
              <thead>
                <tr className="bg-[#111317] text-white">
                  {sizeChart.columns.map((col) => (
                    <th
                      key={col}
                      scope="col"
                      className="border border-[#111317] px-4 py-2.5 font-mono text-xs font-bold uppercase tracking-wider"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sizeChart.rows.map((row) => {
                  const isHighlighted = isSizedCategory
                    ? row.key === selectedVariant
                    : row.key === product.id;
                  return (
                    <tr
                      key={row.key}
                      className={isHighlighted ? 'bg-[#e2f1f6] font-bold' : 'bg-[#fbf7f0]'}
                    >
                      {row.values.map((val, idx) => (
                        <td
                          key={idx}
                          className="border border-neutral-300 px-4 py-2.5 text-[#111317]"
                        >
                          {val}
                          {idx === 0 && isHighlighted && (
                            <span className="ml-2 bg-[#1ea7e1] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#111317]">
                              {isSizedCategory ? 'Selected' : 'This item'}
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Customer Reviews */}
      <section id="reviews" className="border-2 border-[#111317] bg-[#fbf7f0] p-5 sm:p-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[240px_1fr] md:items-start">
          {/* Rating summary */}
          <div className="border-2 border-[#111317] bg-[#f2ebe0] p-5 text-center md:text-left">
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#0b6f9d]">
              Customer Ratings
            </p>
            <div className="mt-2 flex items-center justify-center gap-2 md:justify-start">
              <span
                className="text-5xl font-black leading-none text-[#111317]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {product.rating.toFixed(1)}
              </span>
              <Star className="h-7 w-7 fill-[#1ea7e1] text-[#111317]" aria-hidden="true" />
            </div>
            <p className="mt-1 text-xs font-medium text-neutral-600">
              Based on {product.reviewCount} verified ratings
            </p>

            <div className="mt-4 space-y-2">
              {starCounts.map(({ stars, pct }) => (
                <div key={stars} className="flex items-center gap-2 text-xs font-mono">
                  <span className="w-6 font-bold text-[#111317]">{stars}★</span>
                  <div className="h-2 flex-1 border border-[#111317] bg-[#fbf7f0]">
                    <div className="h-full bg-[#1ea7e1]" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-8 text-right text-neutral-600">{pct}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Individual review cards */}
          <div className="space-y-4">
            <h2
              className="text-3xl font-black uppercase tracking-tight text-[#111317]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Customer reviews{' '}
              <span className="font-mono text-base font-bold text-[#0b6f9d]">
                ({reviews.length})
              </span>
            </h2>

            <div className="space-y-3">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="border border-neutral-300 bg-[#f2ebe0] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 bg-[#111317] px-2 py-0.5 font-mono text-xs font-bold text-white">
                        {review.rating}
                        <Star className="h-3 w-3 fill-[#1ea7e1] text-[#1ea7e1]" aria-hidden="true" />
                      </span>
                      <h3 className="text-sm font-bold text-[#111317]">{review.title}</h3>
                    </div>
                    <span className="font-mono text-[11px] text-neutral-500">{review.date}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-neutral-700">{review.comment}</p>
                  <p className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-neutral-600">
                    <strong className="text-[#111317]">{review.author}</strong>
                    <span>&middot; {review.city}</span>
                    <span className="inline-flex items-center gap-1 bg-[#e2f1f6] px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#0b6f9d]">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Verified Buyer
                    </span>
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Related products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-4">
          <h2
            className="text-3xl font-black uppercase tracking-tight text-[#111317]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            More in {product.category}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                to={`/product/${rel.id}`}
                className="group flex items-center gap-4 border-2 border-[#111317] bg-[#fbf7f0] p-3 transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#1ea7e1]"
              >
                <img
                  src={getVariantImage(rel.id, rel.variants[0], rel.image)}
                  alt={`${rel.brand} ${rel.name}`}
                  className="h-24 w-24 shrink-0 border border-[#111317] object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#0b6f9d]">
                    {rel.brand}
                  </p>
                  <p className="truncate text-base font-bold text-[#111317] group-hover:underline">
                    {rel.name}
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-sm font-extrabold text-[#111317]">
                      {formatINR(rel.price)}
                    </span>
                    <span className="text-xs text-neutral-500 line-through">
                      {formatINR(rel.mrp)}
                    </span>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#111317]" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

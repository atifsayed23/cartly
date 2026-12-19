import { COUPONS } from '../data/coupons.js';

export const FREE_DELIVERY_THRESHOLD = 999; // Free when subtotal > ₹999
export const DELIVERY_FEE = 49;
export const COD_MAX_LIMIT = 5000; // COD allowed when payable total < ₹5,000

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/**
 * Format a numeric value in Indian Rupee format (e.g. ₹1,299, ₹1,25,000).
 */
export function formatINR(amount) {
  const safeAmount = Number.isFinite(Number(amount)) ? Math.round(Number(amount)) : 0;
  return inrFormatter.format(safeAmount);
}

/**
 * Calculate rounded discount percentage from MRP and selling price.
 */
export function getDiscountPercent(mrp, price) {
  const safeMrp = Number(mrp);
  const safePrice = Number(price);
  if (!Number.isFinite(safeMrp) || !Number.isFinite(safePrice) || safeMrp <= 0 || safePrice >= safeMrp) {
    return 0;
  }
  return Math.round(((safeMrp - safePrice) / safeMrp) * 100);
}

/**
 * Check whether a coupon's expiry date (YYYY-MM-DD) has passed.
 */
export function isCouponExpired(coupon, referenceDate = new Date()) {
  if (!coupon?.expiry) return false;
  const expiryEndOfDay = new Date(`${coupon.expiry}T23:59:59.999`);
  return Number.isNaN(expiryEndOfDay.getTime()) ? false : referenceDate > expiryEndOfDay;
}

/**
 * Compute raw discount amount for a coupon against a given subtotal.
 * Does not check minOrder or expiry; call validateCoupon for full checks.
 */
export function calculateCouponDiscount(coupon, subtotal) {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  if (!coupon || safeSubtotal === 0) return 0;

  let discount = 0;
  if (coupon.type === 'flat') {
    discount = Number(coupon.value) || 0;
  } else if (coupon.type === 'percent') {
    const rawPercent = (safeSubtotal * (Number(coupon.value) || 0)) / 100;
    discount = Math.round(
      Number.isFinite(coupon.maxDiscount) ? Math.min(rawPercent, coupon.maxDiscount) : rawPercent
    );
  }

  return Math.max(0, Math.min(discount, safeSubtotal));
}

/**
 * Validate a coupon object or coupon code string against subtotal and expiry.
 */
export function validateCoupon(couponOrCode, subtotal, couponsList = COUPONS, referenceDate = new Date()) {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);

  if (!couponOrCode) {
    return {
      valid: false,
      reason: 'EMPTY',
      message: 'Please enter a coupon code.',
      discount: 0,
      amountNeeded: 0,
      coupon: null,
    };
  }

  const coupon =
    typeof couponOrCode === 'string'
      ? couponsList.find((c) => c.code.toUpperCase() === couponOrCode.trim().toUpperCase())
      : couponOrCode;

  if (!coupon) {
    return {
      valid: false,
      reason: 'NOT_FOUND',
      message: 'Invalid coupon code. Please check and try again.',
      discount: 0,
      amountNeeded: 0,
      coupon: null,
    };
  }

  if (safeSubtotal <= 0) {
    return {
      valid: false,
      reason: 'EMPTY_BAG',
      message: 'Add items to your bag to apply a coupon.',
      discount: 0,
      amountNeeded: coupon.minOrder || 0,
      coupon,
    };
  }

  if (isCouponExpired(coupon, referenceDate)) {
    return {
      valid: false,
      reason: 'EXPIRED',
      message: `${coupon.code} has expired.`,
      discount: 0,
      amountNeeded: 0,
      coupon,
    };
  }

  const minOrder = Number(coupon.minOrder) || 0;
  if (safeSubtotal < minOrder) {
    const amountNeeded = minOrder - safeSubtotal;
    return {
      valid: false,
      reason: 'MIN_ORDER_NOT_MET',
      message: `Add ${formatINR(amountNeeded)} more to unlock ${coupon.code}.`,
      discount: 0,
      amountNeeded,
      coupon,
    };
  }

  const discount = calculateCouponDiscount(coupon, safeSubtotal);
  return {
    valid: true,
    reason: null,
    message: `${coupon.code} applied! You save ${formatINR(discount)}.`,
    discount,
    amountNeeded: 0,
    coupon,
  };
}

/**
 * Total item quantity across all bag line items.
 */
export function getBagItemCount(bagItems = []) {
  return bagItems.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
}

/**
 * Bag selling-price subtotal before coupons and delivery.
 */
export function getBagSubtotal(bagItems = []) {
  return bagItems.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0), 0);
}

/**
 * Bag MRP total before product discounts, coupons, and delivery.
 */
export function getBagMrpTotal(bagItems = []) {
  return bagItems.reduce(
    (sum, item) => sum + (Number(item.mrp ?? item.price) || 0) * (Number(item.quantity) || 0),
    0
  );
}

/**
 * Delivery fee: ₹0 when subtotal > ₹999 (or bag empty), otherwise ₹49.
 */
export function calculateDeliveryFee(subtotal) {
  const safeSubtotal = Math.max(0, Number(subtotal) || 0);
  if (safeSubtotal === 0) return 0;
  return safeSubtotal > FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
}

/**
 * Cash on Delivery availability: strictly below ₹5,000.
 */
export function isCodAvailable(totalAmount) {
  const safeTotal = Number(totalAmount) || 0;
  return safeTotal > 0 && safeTotal < COD_MAX_LIMIT;
}

/**
 * Calculate complete bag/order price breakdown.
 */
export function calculateOrderTotals(bagItems = [], appliedCoupon = null) {
  const itemCount = getBagItemCount(bagItems);
  const mrpTotal = getBagMrpTotal(bagItems);
  const subtotal = getBagSubtotal(bagItems);
  const productDiscount = Math.max(0, mrpTotal - subtotal);

  const couponValidation = appliedCoupon ? validateCoupon(appliedCoupon, subtotal) : null;
  const appliedCouponValid = Boolean(couponValidation?.valid);
  const couponDiscount = appliedCouponValid ? couponValidation.discount : 0;

  const discountedSubtotal = Math.max(0, subtotal - couponDiscount);
  const deliveryFee = calculateDeliveryFee(subtotal);
  const isFreeDelivery = subtotal > 0 && deliveryFee === 0;
  const freeDeliveryRemaining =
    subtotal === 0 || isFreeDelivery ? 0 : FREE_DELIVERY_THRESHOLD + 1 - subtotal;

  const total = discountedSubtotal + deliveryFee;
  const totalSavings = productDiscount + couponDiscount + (isFreeDelivery ? DELIVERY_FEE : 0);
  const codAvailable = isCodAvailable(total);

  return {
    itemCount,
    mrpTotal,
    subtotal,
    productDiscount,
    couponDiscount,
    appliedCouponValid,
    couponValidation,
    discountedSubtotal,
    deliveryFee,
    isFreeDelivery,
    freeDeliveryRemaining,
    total,
    totalSavings,
    codAvailable,
    codLimit: COD_MAX_LIMIT,
  };
}

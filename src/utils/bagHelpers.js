import { COUPONS } from '../data/coupons.js';
import { formatINR, getBagSubtotal, validateCoupon } from './pricing.js';

export const MAX_ITEM_QUANTITY = 10;

export function makeBagItemKey(productId, variant) {
  return `${productId}::${variant}`;
}

export function findCouponByCode(code, couponsList = COUPONS) {
  if (!code || typeof code !== 'string') return null;
  const normalized = code.trim().toUpperCase();
  return couponsList.find((c) => c.code.toUpperCase() === normalized) ?? null;
}

/**
 * Reconcile bag items and applied coupon atomically.
 * If the coupon is no longer valid (e.g. subtotal fell below minOrder),
 * clears it and returns a human-readable couponNotice.
 */
export function resolveBagAndCoupon(
  nextBag,
  currentCouponCode,
  existingNotice = null,
  couponsList = COUPONS
) {
  const safeBag = Array.isArray(nextBag) ? nextBag : [];

  if (!currentCouponCode) {
    return {
      bag: safeBag,
      appliedCouponCode: null,
      couponNotice: existingNotice,
    };
  }

  const subtotal = getBagSubtotal(safeBag);
  const validation = validateCoupon(currentCouponCode, subtotal, couponsList);

  if (validation.valid) {
    return {
      bag: safeBag,
      appliedCouponCode: validation.coupon.code,
      couponNotice: null,
    };
  }

  let message;
  if (validation.reason === 'EMPTY_BAG') {
    message = `${currentCouponCode} was removed because your bag is now empty.`;
  } else if (validation.reason === 'MIN_ORDER_NOT_MET') {
    const minOrder = validation.coupon?.minOrder ?? 0;
    message = `${currentCouponCode} was removed because your subtotal fell below ${formatINR(
      minOrder
    )}. Add ${formatINR(validation.amountNeeded)} more to use it again.`;
  } else if (validation.reason === 'EXPIRED') {
    message = `${currentCouponCode} expired and was removed from your bag.`;
  } else {
    message = `${currentCouponCode} is no longer valid and was removed.`;
  }

  return {
    bag: safeBag,
    appliedCouponCode: null,
    couponNotice: message,
  };
}

/**
 * Pure helper to add or merge a product+variant into the bag.
 */
export function addItemToBagList(bag, product, variant, quantity = 1) {
  const chosenVariant = variant || product.variants?.[0] || 'Standard';
  const key = makeBagItemKey(product.id, chosenVariant);
  const safeQty = Math.max(1, Number(quantity) || 1);

  const existingIndex = bag.findIndex((item) => item.key === key);
  if (existingIndex === -1) {
    return [
      ...bag,
      {
        key,
        productId: product.id,
        name: product.name,
        brand: product.brand,
        image: product.image,
        price: product.price,
        mrp: product.mrp,
        variantLabel: product.variantLabel || 'Variant',
        variant: chosenVariant,
        quantity: Math.min(safeQty, MAX_ITEM_QUANTITY),
      },
    ];
  }

  return bag.map((item, idx) =>
    idx === existingIndex
      ? { ...item, quantity: Math.min(item.quantity + safeQty, MAX_ITEM_QUANTITY) }
      : item
  );
}

/**
 * Pure helper to change a bag item's variant, merging quantities if the target variant exists.
 */
export function changeBagItemVariant(bag, itemKey, newVariant) {
  const currentIndex = bag.findIndex((item) => item.key === itemKey);
  if (currentIndex === -1) return bag;

  const currentItem = bag[currentIndex];
  if (!newVariant || newVariant === currentItem.variant) return bag;

  const targetKey = makeBagItemKey(currentItem.productId, newVariant);
  const targetIndex = bag.findIndex((item) => item.key === targetKey);

  if (targetIndex !== -1) {
    return bag
      .map((item, idx) =>
        idx === targetIndex
          ? { ...item, quantity: Math.min(item.quantity + currentItem.quantity, MAX_ITEM_QUANTITY) }
          : item
      )
      .filter((_, idx) => idx !== currentIndex);
  }

  return bag.map((item, idx) =>
    idx === currentIndex ? { ...item, key: targetKey, variant: newVariant } : item
  );
}

/**
 * Generate a readable mocked order ID like CRT-2026-482193.
 */
export function generateOrderId(date = new Date()) {
  const year = date.getFullYear();
  const suffix = Math.floor(100000 + Math.random() * 900000);
  return `CRT-${year}-${suffix}`;
}

/**
 * Compute an estimated delivery date N days from the order timestamp.
 */
export function getEstimatedDeliveryDate(baseDate = new Date(), daysAhead = 4) {
  const estimated = new Date(baseDate);
  estimated.setDate(estimated.getDate() + daysAhead);
  return estimated.toISOString();
}

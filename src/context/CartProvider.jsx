import { useCallback, useEffect, useMemo, useState } from 'react';
import { INITIAL_ADDRESSES } from '../data/addresses.js';
import { COUPONS } from '../data/coupons.js';
import { calculateOrderTotals, getBagSubtotal, validateCoupon } from '../utils/pricing.js';
import {
  addItemToBagList,
  changeBagItemVariant,
  findCouponByCode,
  generateOrderId,
  getEstimatedDeliveryDate,
  MAX_ITEM_QUANTITY,
  resolveBagAndCoupon,
} from '../utils/bagHelpers.js';
import { readStorage, STORAGE_KEYS, writeStorage } from '../utils/storage.js';
import { CartContext } from './cartContext.js';

function loadInitialCartState() {
  const saved = readStorage(STORAGE_KEYS.CART_STATE, null);
  const bag = Array.isArray(saved?.bag) ? saved.bag : [];
  const appliedCouponCode =
    typeof saved?.appliedCouponCode === 'string' ? saved.appliedCouponCode : null;

  return resolveBagAndCoupon(bag, appliedCouponCode, null, COUPONS);
}

function loadInitialAddresses() {
  const saved = readStorage(STORAGE_KEYS.ADDRESSES, null);
  if (Array.isArray(saved) && saved.length > 0) return saved;
  return INITIAL_ADDRESSES;
}

function loadInitialSelectedAddressId() {
  const addresses = loadInitialAddresses();
  const savedId = readStorage(STORAGE_KEYS.SELECTED_ADDRESS_ID, null);
  if (savedId && addresses.some((a) => a.id === savedId)) return savedId;
  return addresses[0]?.id ?? null;
}

function loadInitialOrders() {
  const saved = readStorage(STORAGE_KEYS.ORDERS, null);
  return Array.isArray(saved) ? saved : [];
}

function loadInitialPaymentMethod() {
  const saved = readStorage(STORAGE_KEYS.LAST_PAYMENT_METHOD, 'upi');
  return ['upi', 'card', 'netbanking', 'cod'].includes(saved) ? saved : 'upi';
}

export function CartProvider({ children }) {
  const [cartState, setCartState] = useState(loadInitialCartState);
  const [lastRemovedItem, setLastRemovedItem] = useState(null);
  const [addresses, setAddresses] = useState(loadInitialAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState(loadInitialSelectedAddressId);
  const [orders, setOrders] = useState(loadInitialOrders);
  const [lastPaymentMethod, setLastPaymentMethod] = useState(loadInitialPaymentMethod);

  // Persist core cart state (bag + applied coupon code).
  useEffect(() => {
    writeStorage(STORAGE_KEYS.CART_STATE, {
      bag: cartState.bag,
      appliedCouponCode: cartState.appliedCouponCode,
    });
  }, [cartState.bag, cartState.appliedCouponCode]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ADDRESSES, addresses);
  }, [addresses]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.SELECTED_ADDRESS_ID, selectedAddressId);
  }, [selectedAddressId]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.ORDERS, orders);
  }, [orders]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.LAST_PAYMENT_METHOD, lastPaymentMethod);
  }, [lastPaymentMethod]);

  const appliedCoupon = useMemo(
    () => findCouponByCode(cartState.appliedCouponCode, COUPONS),
    [cartState.appliedCouponCode]
  );

  const totals = useMemo(
    () => calculateOrderTotals(cartState.bag, appliedCoupon),
    [cartState.bag, appliedCoupon]
  );

  const selectedAddress = useMemo(() => {
    if (!addresses.length) return null;
    return addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];
  }, [addresses, selectedAddressId]);

  const latestOrder = orders[0] ?? null;

  const addToBag = useCallback((product, variant, quantity = 1) => {
    if (!product) return;
    setLastRemovedItem(null);
    setCartState((prev) => {
      const nextBag = addItemToBagList(prev.bag, product, variant, quantity);
      return resolveBagAndCoupon(nextBag, prev.appliedCouponCode, null, COUPONS);
    });
  }, []);

  const updateQuantity = useCallback((itemKey, nextQuantity) => {
    const qty = Number(nextQuantity);
    if (!Number.isFinite(qty)) return;

    setCartState((prev) => {
      let nextBag;
      if (qty <= 0) {
        nextBag = prev.bag.filter((item) => item.key !== itemKey);
      } else {
        const clamped = Math.min(Math.max(1, Math.floor(qty)), MAX_ITEM_QUANTITY);
        nextBag = prev.bag.map((item) =>
          item.key === itemKey ? { ...item, quantity: clamped } : item
        );
      }
      return resolveBagAndCoupon(nextBag, prev.appliedCouponCode, null, COUPONS);
    });
  }, []);

  const removeFromBag = useCallback(
    (itemKey) => {
      const removed = cartState.bag.find((item) => item.key === itemKey) ?? null;
      if (removed) setLastRemovedItem(removed);
      setCartState((prev) => {
        const nextBag = prev.bag.filter((item) => item.key !== itemKey);
        return resolveBagAndCoupon(nextBag, prev.appliedCouponCode, null, COUPONS);
      });
    },
    [cartState.bag]
  );

  const undoRemove = useCallback(() => {
    if (!lastRemovedItem) return;
    const itemToRestore = lastRemovedItem;
    setLastRemovedItem(null);
    setCartState((prev) => {
      const nextBag = addItemToBagList(
        prev.bag,
        {
          id: itemToRestore.productId,
          name: itemToRestore.name,
          brand: itemToRestore.brand,
          image: itemToRestore.image,
          price: itemToRestore.price,
          mrp: itemToRestore.mrp,
          variantLabel: itemToRestore.variantLabel,
          variants: [itemToRestore.variant],
        },
        itemToRestore.variant,
        itemToRestore.quantity
      );
      return resolveBagAndCoupon(nextBag, prev.appliedCouponCode, null, COUPONS);
    });
  }, [lastRemovedItem]);

  const dismissUndoRemove = useCallback(() => {
    setLastRemovedItem(null);
  }, []);

  const updateItemVariant = useCallback((itemKey, newVariant) => {
    setCartState((prev) => {
      const nextBag = changeBagItemVariant(prev.bag, itemKey, newVariant);
      return resolveBagAndCoupon(nextBag, prev.appliedCouponCode, null, COUPONS);
    });
  }, []);

  const clearBag = useCallback(() => {
    setLastRemovedItem(null);
    setCartState({
      bag: [],
      appliedCouponCode: null,
      couponNotice: null,
    });
  }, []);

  const applyCoupon = useCallback(
    (codeOrCoupon) => {
      const subtotal = getBagSubtotal(cartState.bag);
      const result = validateCoupon(codeOrCoupon, subtotal, COUPONS);
      if (result.valid) {
        setCartState((prev) => ({
          ...prev,
          appliedCouponCode: result.coupon.code,
          couponNotice: null,
        }));
      }
      return result;
    },
    [cartState.bag]
  );

  const removeCoupon = useCallback(() => {
    setCartState((prev) => ({
      ...prev,
      appliedCouponCode: null,
      couponNotice: null,
    }));
  }, []);

  const clearCouponNotice = useCallback(() => {
    setCartState((prev) => ({
      ...prev,
      couponNotice: null,
    }));
  }, []);

  const selectAddress = useCallback((addressId) => {
    setSelectedAddressId(addressId);
  }, []);

  const addAddress = useCallback((addressInput) => {
    const newAddress = {
      id: `addr-${Date.now()}`,
      label: addressInput.label?.trim() || 'Other',
      fullName: addressInput.fullName?.trim() || '',
      phone: addressInput.phone?.trim() || '',
      line1: addressInput.line1?.trim() || '',
      line2: addressInput.line2?.trim() || '',
      city: addressInput.city?.trim() || '',
      state: addressInput.state?.trim() || '',
      pincode: addressInput.pincode?.trim() || '',
    };
    setAddresses((prev) => [newAddress, ...prev]);
    setSelectedAddressId(newAddress.id);
    return newAddress;
  }, []);

  const updateAddress = useCallback((addressId, updates) => {
    setAddresses((prev) =>
      prev.map((addr) => (addr.id === addressId ? { ...addr, ...updates, id: addr.id } : addr))
    );
  }, []);

  const removeAddress = useCallback(
    (addressId) => {
      const next = addresses.filter((addr) => addr.id !== addressId);
      setAddresses(next);
      if (selectedAddressId === addressId) {
        setSelectedAddressId(next[0]?.id ?? null);
      }
    },
    [addresses, selectedAddressId]
  );

  const placeOrder = useCallback(
    ({ paymentMethod, paymentDetail, address }) => {
      const now = new Date();
      const shippingAddress = address || selectedAddress;
      const order = {
        id: generateOrderId(now),
        status: 'confirmed',
        placedAt: now.toISOString(),
        estimatedDelivery: getEstimatedDeliveryDate(now, 4),
        cancelledAt: null,
        cancelReason: null,
        items: cartState.bag.map((item) => ({ ...item })),
        coupon: appliedCoupon
          ? {
              code: appliedCoupon.code,
              title: appliedCoupon.title,
              discount: totals.couponDiscount,
            }
          : null,
        totals: { ...totals },
        address: shippingAddress ? { ...shippingAddress } : null,
        paymentMethod,
        paymentDetail,
      };

      setOrders((prev) => [order, ...prev]);
      if (['upi', 'card', 'netbanking', 'cod'].includes(paymentMethod)) {
        setLastPaymentMethod(paymentMethod);
      }
      return order;
    },
    [appliedCoupon, cartState.bag, selectedAddress, totals]
  );

  const cancelOrder = useCallback((orderId, reason = '') => {
    const cancelledAt = new Date().toISOString();
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId && order.status !== 'cancelled'
          ? {
              ...order,
              status: 'cancelled',
              cancelledAt,
              cancelReason: reason.trim() || 'Cancelled by customer',
            }
          : order
      )
    );
  }, []);

  const reorderItems = useCallback((items = []) => {
    if (!Array.isArray(items) || items.length === 0) return;
    setLastRemovedItem(null);
    setCartState((prev) => {
      let nextBag = prev.bag;
      for (const item of items) {
        nextBag = addItemToBagList(
          nextBag,
          {
            id: item.productId,
            name: item.name,
            brand: item.brand,
            image: item.image,
            price: item.price,
            mrp: item.mrp,
            variantLabel: item.variantLabel,
            variants: [item.variant],
          },
          item.variant,
          item.quantity
        );
      }
      return resolveBagAndCoupon(nextBag, prev.appliedCouponCode, null, COUPONS);
    });
  }, []);

  const value = useMemo(
    () => ({
      // Bag state & actions
      bag: cartState.bag,
      itemCount: totals.itemCount,
      totals,
      addToBag,
      updateQuantity,
      removeFromBag,
      updateItemVariant,
      clearBag,
      lastRemovedItem,
      undoRemove,
      dismissUndoRemove,

      // Coupon state & actions
      appliedCoupon,
      appliedCouponCode: cartState.appliedCouponCode,
      couponNotice: cartState.couponNotice,
      applyCoupon,
      removeCoupon,
      clearCouponNotice,

      // Addresses
      addresses,
      selectedAddressId,
      selectedAddress,
      selectAddress,
      addAddress,
      updateAddress,
      removeAddress,

      // Orders & checkout metadata (never raw card details)
      orders,
      latestOrder,
      placeOrder,
      cancelOrder,
      reorderItems,
      lastPaymentMethod,
      setLastPaymentMethod,
    }),
    [
      addAddress,
      addToBag,
      addresses,
      appliedCoupon,
      applyCoupon,
      cancelOrder,
      cartState.appliedCouponCode,
      cartState.bag,
      cartState.couponNotice,
      clearBag,
      clearCouponNotice,
      dismissUndoRemove,
      lastPaymentMethod,
      lastRemovedItem,
      latestOrder,
      orders,
      placeOrder,
      removeAddress,
      removeCoupon,
      removeFromBag,
      reorderItems,
      selectAddress,
      selectedAddress,
      selectedAddressId,
      totals,
      undoRemove,
      updateAddress,
      updateItemVariant,
      updateQuantity,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

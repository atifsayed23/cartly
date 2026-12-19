export const STORAGE_KEYS = {
  CART_STATE: 'cartly_cart_state_v1',
  ADDRESSES: 'cartly_addresses_v1',
  SELECTED_ADDRESS_ID: 'cartly_selected_address_id_v1',
  ORDERS: 'cartly_orders_v1',
  LAST_PAYMENT_METHOD: 'cartly_last_payment_method_v1',
};

/**
 * Safely read and JSON-parse a key from localStorage.
 */
export function readStorage(key, fallback) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return fallback;
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Safely JSON-stringify and persist a value to localStorage.
 */
export function writeStorage(key, value) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return false;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

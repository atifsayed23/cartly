export const UPI_APPS = [
  { id: 'gpay', name: 'Google Pay', short: 'GPay', suffix: '@okhdfcbank' },
  { id: 'phonepe', name: 'PhonePe', short: 'Pe', suffix: '@ybl' },
  { id: 'paytm', name: 'Paytm', short: 'Paytm', suffix: '@paytm' },
];

export const POPULAR_BANKS = [
  { code: 'HDFC', name: 'HDFC Bank' },
  { code: 'ICICI', name: 'ICICI Bank' },
  { code: 'SBI', name: 'State Bank of India' },
  { code: 'AXIS', name: 'Axis Bank' },
  { code: 'KOTAK', name: 'Kotak Mahindra Bank' },
  { code: 'PNB', name: 'Punjab National Bank' },
];

export const ALL_BANKS = [
  ...POPULAR_BANKS,
  { code: 'BOB', name: 'Bank of Baroda' },
  { code: 'CANARA', name: 'Canara Bank' },
  { code: 'IDFC', name: 'IDFC FIRST Bank' },
  { code: 'INDUSIND', name: 'IndusInd Bank' },
  { code: 'FEDERAL', name: 'Federal Bank' },
  { code: 'YES', name: 'Yes Bank' },
  { code: 'UNION', name: 'Union Bank of India' },
];

export const UPI_ID_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;

/**
 * Strip non-digits from a card number string.
 */
export function getCardDigits(value = '') {
  return String(value).replace(/\D/g, '').slice(0, 16);
}

/**
 * Format card number digits into groups of 4 (e.g. "4111 1111 1111 1111").
 */
export function formatCardNumber(value = '') {
  const digits = getCardDigits(value);
  return digits.replace(/(.{4})/g, '$1 ').trim();
}

/**
 * Format card expiry input as MM/YY.
 */
export function formatExpiry(value = '') {
  const digits = String(value).replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/**
 * Detect Visa, Mastercard, or RuPay network from card prefix.
 */
export function detectCardNetwork(rawNumber = '') {
  const digits = getCardDigits(rawNumber);
  if (!digits) return null;

  if (digits.startsWith('4')) {
    return 'Visa';
  }

  const first2 = Number(digits.slice(0, 2));
  const first3 = Number(digits.slice(0, 3));
  const first4 = Number(digits.slice(0, 4));

  if (
    (digits.length >= 2 && first2 >= 51 && first2 <= 55) ||
    (digits.length >= 4 && first4 >= 2221 && first4 <= 2720)
  ) {
    return 'Mastercard';
  }

  if (
    digits.startsWith('60') ||
    digits.startsWith('65') ||
    digits.startsWith('81') ||
    digits.startsWith('82') ||
    digits.startsWith('508') ||
    first3 === 353 ||
    first3 === 356
  ) {
    return 'RuPay';
  }

  return null;
}

/**
 * Luhn checksum validation for card numbers.
 */
export function isValidLuhn(rawNumber = '') {
  const digits = getCardDigits(rawNumber);
  if (digits.length !== 16) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i -= 1) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}

/**
 * Build a safe masked card label for order confirmation (never stores full PAN).
 */
export function maskCardDisplay(rawNumber = '', network = null) {
  const digits = getCardDigits(rawNumber);
  const last4 = digits.slice(-4) || '0000';
  return network ? `${network} •••• ${last4}` : `Card •••• ${last4}`;
}

/**
 * Validate UPI selection and UPI ID format.
 */
export function validateUpi(upiId = '', selectedAppId = '') {
  const errors = {};
  const trimmed = String(upiId).trim();

  if (!selectedAppId) {
    errors.app = 'Select a UPI app.';
  }

  if (!trimmed) {
    errors.upiId = 'Enter your UPI ID (e.g. name@okhdfcbank).';
  } else if (!UPI_ID_REGEX.test(trimmed)) {
    errors.upiId = 'Enter a valid UPI ID like name@okhdfcbank or 9876543210@ybl.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate card number, expiry (MM/YY not expired), CVV, and cardholder name.
 */
export function validateCard(card, referenceDate = new Date()) {
  const errors = {};
  const digits = getCardDigits(card?.number);
  const network = detectCardNetwork(digits);

  if (!digits) {
    errors.number = 'Enter your 16-digit card number.';
  } else if (digits.length !== 16) {
    errors.number = 'Card number must be 16 digits.';
  } else if (!isValidLuhn(digits)) {
    errors.number = 'Card number looks invalid. Please double-check the digits.';
  } else if (!network) {
    errors.number = 'Only Visa, Mastercard, and RuPay cards are supported.';
  }

  const expiry = String(card?.expiry ?? '').trim();
  const expiryMatch = /^(\d{2})\/(\d{2})$/.exec(expiry);
  if (!expiry) {
    errors.expiry = 'Enter expiry (MM/YY).';
  } else if (!expiryMatch) {
    errors.expiry = 'Use MM/YY format.';
  } else {
    const month = Number(expiryMatch[1]);
    const year = 2000 + Number(expiryMatch[2]);
    const currentYear = referenceDate.getFullYear();
    const currentMonth = referenceDate.getMonth() + 1;

    if (month < 1 || month > 12) {
      errors.expiry = 'Month must be between 01 and 12.';
    } else if (year < currentYear || (year === currentYear && month < currentMonth)) {
      errors.expiry = 'This card has expired.';
    }
  }

  const cvv = String(card?.cvv ?? '').replace(/\D/g, '');
  if (!cvv) {
    errors.cvv = 'Enter CVV.';
  } else if (cvv.length !== 3) {
    errors.cvv = 'CVV must be 3 digits.';
  }

  const name = String(card?.name ?? '').trim();
  if (!name) {
    errors.name = 'Enter the name on the card.';
  } else if (name.length < 2) {
    errors.name = 'Enter the full name on the card.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    network,
    errors,
  };
}

/**
 * Validate Net Banking selection.
 */
export function validateNetBanking(bankCode = '') {
  const bank = ALL_BANKS.find((b) => b.code === bankCode) ?? null;
  return {
    valid: Boolean(bank),
    bank,
    error: bank ? '' : 'Please select a bank to continue.',
  };
}

/**
 * Validate mocked Indian delivery address fields.
 */
export function validateAddress(address) {
  const errors = {};
  const fullName = String(address?.fullName ?? '').trim();
  const phone = String(address?.phone ?? '').replace(/\D/g, '');
  const line1 = String(address?.line1 ?? '').trim();
  const city = String(address?.city ?? '').trim();
  const state = String(address?.state ?? '').trim();
  const pincode = String(address?.pincode ?? '').replace(/\D/g, '');

  if (fullName.length < 2) errors.fullName = 'Enter recipient full name.';
  if (!/^[6-9]\d{9}$/.test(phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  if (line1.length < 5) errors.line1 = 'Enter flat/house number and street address.';
  if (city.length < 2) errors.city = 'Enter city.';
  if (state.length < 2) errors.state = 'Enter state.';
  if (!/^\d{6}$/.test(pincode)) errors.pincode = 'Enter a valid 6-digit pincode.';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

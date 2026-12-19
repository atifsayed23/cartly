/**
 * Color swatch hex & CSS photo color-grading filters per product variant.
 * Keeps the exact same studio product geometry & angle while visibly
 * updating the product finish across Listing, Detail, Bag, Checkout, and Receipt.
 */
export const VARIANT_VISUALS = {
  // Minimalist Leather Bifold Wallet (base image: warm Tan leather)
  'ac-001': {
    Tan: { swatch: '#A4643D', filter: 'none', isOriginal: true },
    Espresso: {
      swatch: '#3E2417',
      filter: 'brightness(0.62) contrast(1.25) saturate(0.9)',
      isOriginal: false,
    },
    Black: {
      swatch: '#1C1E22',
      filter: 'grayscale(1) brightness(0.6) contrast(1.35)',
      isOriginal: false,
    },
  },
  // Polarized Round Sunglasses (base image: Gold / Green)
  'ac-002': {
    'Gold / Green': { swatch: '#C49B4E', filter: 'none', isOriginal: true },
    'Silver / Grey': {
      swatch: '#9AA0A8',
      filter: 'grayscale(0.92) contrast(1.08) brightness(1.02)',
      isOriginal: false,
    },
    'Matte Black': {
      swatch: '#1F2328',
      filter: 'grayscale(1) brightness(0.65) contrast(1.4)',
      isOriginal: false,
    },
  },
  // Urban Commuter Backpack (base image: Jet Black)
  'ac-003': {
    'Jet Black': { swatch: '#181A1F', filter: 'none', isOriginal: true },
    Charcoal: {
      swatch: '#525963',
      filter: 'brightness(1.32) contrast(0.9) saturate(0.35)',
      isOriginal: false,
    },
    Navy: {
      swatch: '#1E3A5F',
      filter: 'sepia(0.55) hue-rotate(178deg) saturate(2.4) brightness(1.12) contrast(1.05)',
      isOriginal: false,
    },
  },
  // True Wireless Earbuds
  'tc-001': {
    'Obsidian Black': {
      swatch: '#1C1F24',
      filter: 'brightness(0.8) contrast(1.2) saturate(0.55)',
      isOriginal: false,
    },
    'Cloud White': {
      swatch: '#EFECE6',
      filter: 'brightness(1.14) contrast(0.92) saturate(0.25)',
      isOriginal: false,
    },
    'Slate Grey': {
      swatch: '#6F7782',
      filter: 'grayscale(0.9) brightness(0.96) contrast(1.06)',
      isOriginal: false,
    },
  },
  // Portable Bluetooth Speaker (base image: Obsidian black)
  'tc-002': {
    Obsidian: { swatch: '#1B1D22', filter: 'none', isOriginal: true },
    'Slate Blue': {
      swatch: '#386182',
      filter: 'sepia(0.45) hue-rotate(168deg) saturate(2.1) brightness(1.08)',
      isOriginal: false,
    },
    Crimson: {
      swatch: '#9B2226',
      filter: 'sepia(0.6) hue-rotate(312deg) saturate(2.5) brightness(0.96) contrast(1.06)',
      isOriginal: false,
    },
  },
  // Wireless Over-Ear Headphones (base image: Matte Black)
  'tc-003': {
    'Matte Black': { swatch: '#1A1D22', filter: 'none', isOriginal: true },
    Silver: {
      swatch: '#B4BAC2',
      filter: 'grayscale(0.92) brightness(1.14) contrast(0.95)',
      isOriginal: false,
    },
    'Warm Sand': {
      swatch: '#C9AE8A',
      filter: 'sepia(0.6) hue-rotate(-14deg) saturate(0.75) brightness(1.1) contrast(0.92)',
      isOriginal: false,
    },
  },
};

export function getVariantVisual(productId, variant) {
  return VARIANT_VISUALS[productId]?.[variant] ?? null;
}

export function getVariantImageStyle(productId, variant) {
  const visual = getVariantVisual(productId, variant);
  if (!visual || visual.filter === 'none') return undefined;
  return { filter: visual.filter };
}

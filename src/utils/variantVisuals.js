/**
 * Color swatch hex & real studio-recolored product photographs per variant.
 * Every alternate image preserves the exact original background, lighting,
 * shadows, and geometry while changing ONLY the product color.
 */
export const VARIANT_VISUALS = {
  // Minimalist Leather Bifold Wallet (default: Tan Unsplash image)
  'ac-001': {
    Tan: { swatch: '#A4643D', image: null },
    Espresso: { swatch: '#3B2114', image: '/images/variants/ac-001-espresso.jpg' },
    Black: { swatch: '#181A1E', image: '/images/variants/ac-001-black.jpg' },
  },
  // Polarized Round Sunglasses (default: Gold / Green Unsplash image)
  'ac-002': {
    'Gold / Green': { swatch: '#C49B4E', image: null },
    'Silver / Grey': { swatch: '#A6AEB8', image: '/images/variants/ac-002-silver.jpg' },
    'Matte Black': { swatch: '#1D2024', image: '/images/variants/ac-002-black.jpg' },
  },
  // Urban Commuter Backpack (default: Jet Black Unsplash image)
  'ac-003': {
    'Jet Black': { swatch: '#181A1F', image: null },
    Charcoal: { swatch: '#4E5560', image: '/images/variants/ac-003-charcoal.jpg' },
    Navy: { swatch: '#1C3558', image: '/images/variants/ac-003-navy.jpg' },
  },
  // True Wireless Earbuds (three dedicated single-colorway editions)
  'tc-001': {
    'Obsidian Black': { swatch: '#1A1D22', image: '/images/variants/tc-001-obsidian.jpg' },
    'Cloud White': { swatch: '#F3F2EE', image: '/images/variants/tc-001-cloud-white.jpg' },
    'Slate Grey': { swatch: '#646F7D', image: '/images/variants/tc-001-slate-grey.jpg' },
  },
  // Portable Bluetooth Speaker (default: Obsidian Unsplash image)
  'tc-002': {
    Obsidian: { swatch: '#1B1D22', image: null },
    'Slate Blue': { swatch: '#365F80', image: '/images/variants/tc-002-slate-blue.jpg' },
    Crimson: { swatch: '#8E2326', image: '/images/variants/tc-002-crimson.jpg' },
  },
  // Wireless Over-Ear Headphones (default: Matte Black Unsplash image)
  'tc-003': {
    'Matte Black': { swatch: '#1A1D22', image: null },
    Silver: { swatch: '#C2C8D0', image: '/images/variants/tc-003-silver.jpg' },
    'Warm Sand': { swatch: '#C9B295', image: '/images/variants/tc-003-warm-sand.jpg' },
  },
};

export function getVariantVisual(productId, variant) {
  return VARIANT_VISUALS[productId]?.[variant] ?? null;
}

export function getVariantImage(productId, variant, fallbackImage) {
  const visual = getVariantVisual(productId, variant);
  return visual?.image || fallbackImage;
}

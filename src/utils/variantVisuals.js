import ac001Black from '../assets/variants/ac-001-black.jpg';
import ac001Espresso from '../assets/variants/ac-001-espresso.jpg';
import ac002Black from '../assets/variants/ac-002-black.jpg';
import ac002Silver from '../assets/variants/ac-002-silver.jpg';
import ac003Charcoal from '../assets/variants/ac-003-charcoal.jpg';
import ac003Navy from '../assets/variants/ac-003-navy.jpg';
import tc001CloudWhite from '../assets/variants/tc-001-cloud-white.jpg';
import tc001Obsidian from '../assets/variants/tc-001-obsidian.jpg';
import tc001SlateGrey from '../assets/variants/tc-001-slate-grey.jpg';
import tc002Crimson from '../assets/variants/tc-002-crimson.jpg';
import tc002SlateBlue from '../assets/variants/tc-002-slate-blue.jpg';
import tc003Silver from '../assets/variants/tc-003-silver.jpg';
import tc003WarmSand from '../assets/variants/tc-003-warm-sand.jpg';

/**
 * Color swatch hex & Vite-bundled studio-recolored product photos per variant.
 * Static ES imports ensure Vite hashes & bundles every image into dist/assets/
 * so they always load reliably on Vercel, Netlify, and local dev/preview.
 */
export const VARIANT_VISUALS = {
  // Minimalist Leather Bifold Wallet (default: Tan Unsplash image)
  'ac-001': {
    Tan: { swatch: '#A4643D', image: null },
    Espresso: { swatch: '#3B2114', image: ac001Espresso },
    Black: { swatch: '#181A1E', image: ac001Black },
  },
  // Polarized Round Sunglasses (default: Gold / Green Unsplash image)
  'ac-002': {
    'Gold / Green': { swatch: '#C49B4E', image: null },
    'Silver / Grey': { swatch: '#A6AEB8', image: ac002Silver },
    'Matte Black': { swatch: '#1D2024', image: ac002Black },
  },
  // Urban Commuter Backpack (default: Jet Black Unsplash image)
  'ac-003': {
    'Jet Black': { swatch: '#181A1F', image: null },
    Charcoal: { swatch: '#4E5560', image: ac003Charcoal },
    Navy: { swatch: '#1C3558', image: ac003Navy },
  },
  // True Wireless Earbuds (three dedicated single-colorway editions)
  'tc-001': {
    'Obsidian Black': { swatch: '#1A1D22', image: tc001Obsidian },
    'Cloud White': { swatch: '#F3F2EE', image: tc001CloudWhite },
    'Slate Grey': { swatch: '#646F7D', image: tc001SlateGrey },
  },
  // Portable Bluetooth Speaker (default: Obsidian Unsplash image)
  'tc-002': {
    Obsidian: { swatch: '#1B1D22', image: null },
    'Slate Blue': { swatch: '#365F80', image: tc002SlateBlue },
    Crimson: { swatch: '#8E2326', image: tc002Crimson },
  },
  // Wireless Over-Ear Headphones (default: Matte Black Unsplash image)
  'tc-003': {
    'Matte Black': { swatch: '#1A1D22', image: null },
    Silver: { swatch: '#C2C8D0', image: tc003Silver },
    'Warm Sand': { swatch: '#C9B295', image: tc003WarmSand },
  },
};

const preloadedUrls = new Set();

export function getVariantVisual(productId, variant) {
  return VARIANT_VISUALS[productId]?.[variant] ?? null;
}

export function getVariantImage(productId, variant, fallbackImage) {
  const visual = getVariantVisual(productId, variant);
  return visual?.image || fallbackImage;
}

/**
 * Warm browser cache for a product's alternate color photos so switches are instant.
 */
export function preloadProductVariants(productId) {
  if (typeof Image === 'undefined') return;
  const variants = VARIANT_VISUALS[productId];
  if (!variants) return;
  for (const meta of Object.values(variants)) {
    if (meta.image && !preloadedUrls.has(meta.image)) {
      preloadedUrls.add(meta.image);
      const img = new Image();
      img.src = meta.image;
    }
  }
}

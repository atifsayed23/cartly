# Cartly

A 5-screen responsive e-commerce shopping flow built for the **Quickeee Software Development Intern — Engineering Assignment**. Fully mocked client-side with React, Vite, Tailwind CSS v4, and `localStorage` persistence.

> **Footer credit:** Made with ❤️ by Mohammed Atif Sayed

---

## The 5-Screen Flow

1. **Product Listing (`/`)** — 12 curated products across 4 categories (**Clothing**, **Footwear**, **Accessories**, **Tech**), live search, category filters, sorting (`Featured`, `Price: Low to High`, `Price: High to Low`, `Discount: High to Low`), on-card variant picker, skeleton loading state, empty state with reset CTA, and live header bag count badge.
2. **Shopping Bag (`/bag`)** — Product image, brand, name, unit/line price, struck-through MRP & discount %, inline variant switcher (merges automatically if switched to an existing variant), quantity stepper (`1`–`10`), remove with **Undo**, free-delivery progress banner (`> ₹999` free, else `₹49`), auto-cleared coupon notices, coupon link/removal, and reusable price breakdown.
3. **Coupons & Offers (`/coupons`)** — 6 flat and percentage coupons (with max discount caps), split into **Available** (sorted by highest savings with a **Best offer** badge) and **Unavailable** (sorted closest-to-unlock with exact `"Add ₹X more to unlock"` reasons), manual code input with validation, copy code button, and expandable terms. One coupon at a time; applying immediately returns to `/bag`.
4. **Checkout & Payment (`/checkout`)** — Saved mocked Indian addresses with change/add-new form validation, sticky desktop summary panel, collapsible mobile summary + sticky bottom Pay bar, and 4 mocked payment methods:
   - **UPI** — Google Pay, PhonePe, Paytm quick picks + format validation (`fail@upi` triggers a simulated decline with **Retry**)
   - **Card** — 4-digit grouping, live **Visa / Mastercard / RuPay** detection, Luhn checksum, `MM/YY` expiry (blocks past dates), masked 3-digit CVV, cardholder name *(never stored in `localStorage`)*
   - **Net banking** — 6 popular bank quick picks synced with a 13-bank selector
   - **Cash on Delivery** — Enabled only for orders strictly under `₹5,000`
   - Pay button displays the exact payable total, stays disabled until address + chosen method are valid, and locks double-taps during a simulated 1.2s processing state.
5. **Payment Success (`/success`)** — Animated confirmation check badge (honoring `prefers-reduced-motion`), copyable Order ID (`CRT-YYYY-XXXXXX`), amount paid, masked payment method, order date & time, estimated delivery date (+4 days), barcode receipt stamp, items summary, downloadable `.txt` receipt, and **Continue shopping** CTA. Bag and coupon clear immediately after order placement so the header shows **`BAG 0`**, while the order receipt persists across refreshes.

---

## Tech Stack

- **React 19** + **Vite 8** — fast dev/build cycle with zero unnecessary runtime overhead.
- **Tailwind CSS v4** (`@tailwindcss/vite`) — utility-first styling with CSS custom tokens (`@theme`) and custom editorial utilities (diagonal stripes, ticker marquee, barcode strips).
- **React Router v7** — clean URL routing across all 5 screens (`vercel.json` handles SPA refresh rewrites).
- **lucide-react** — crisp, consistent accessible iconography.
- **`localStorage`** — persists bag items, applied coupon code, saved mocked addresses, completed orders, and last-used payment method key (*never* raw card details).

---

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Run ESLint
npm run lint

# 4. Create production build
npm run build

# 5. Preview production build locally
npm run preview
```

---

## Folder Structure

```text
src/
├── components/       # Shared shell & reusable UI (Header, Footer, Layout, BrandMark,
│                     #   ProductCard, ProductCardSkeleton, BagItemCard, CouponCard,
│                     #   PriceBreakdown, AddressSection, PaymentSection)
├── context/          # Global state split cleanly (cartContext.js + CartProvider.jsx)
├── data/             # Mocked datasets (products.js, coupons.js, addresses.js)
├── pages/            # One component per screen (ProductListingPage, BagPage,
│                     #   CouponsPage, CheckoutPage, SuccessPage)
├── utils/            # Pure testable logic (pricing.js, bagHelpers.js,
│                     #   paymentValidation.js, storage.js)
├── App.jsx           # Route definitions
├── index.css         # Tailwind v4 tokens, stripe/barcode utilities, animations
└── main.jsx          # App entry wrapped in CartProvider
```

---

## Pricing & Business Rules

- **Currency:** Indian `₹` format everywhere via `Intl.NumberFormat('en-IN')` (e.g. `₹1,299`, `₹1,25,000`).
- **Delivery fee:** Free strictly **above `₹999`** (i.e. `₹1,000+`), otherwise `₹49`. At `₹999`, the bag prompts `"Add ₹1 more for free delivery"`.
- **Total savings calculation:** `"You're saving ₹X on this order"` = `MRP discount + coupon discount + waived ₹49 delivery fee` (when free delivery is unlocked). For example, `₹1,899` sneakers (MRP `₹2,699`) with `WELCOME200` save `₹800 + ₹200 + ₹49 = ₹1,049`. The UI explicitly notes when the `₹49` free delivery savings are included.
- **Cash on Delivery (COD):** Available only when the payable total is strictly **under `₹5,000`**.
- **Coupon auto-clearing:** If removing an item or lowering quantity causes the subtotal to fall below the applied coupon's `minOrder`, the coupon clears synchronously and shows a clear dismissible alert explaining how much more to add.

### Demo Coupon Codes & Test Inputs

| Code | Offer | Min Order | Max Cap |
| :--- | :--- | ---: | ---: |
| `CARTLY10` | 10% off | ₹599 | ₹500 |
| `WELCOME200` | Flat ₹200 off | ₹999 | — |
| `STYLE15` | 15% off | ₹1,999 | ₹750 |
| `SAVE500` | Flat ₹500 off | ₹2,499 | — |
| `MEGA20` | 20% off | ₹3,999 | ₹1,200 |
| `FESTIVE1000` | Flat ₹1,000 off | ₹4,999 | — |

- **Simulated UPI failure:** Enter `fail@upi` to trigger a retryable bank-decline error banner.
- **Demo card numbers (never stored):**
  - Visa: `4111 1111 1111 1111`
  - Mastercard: `5500 0000 0000 0004`
  - RuPay: `6070 9800 0000 0004`

---

## Thought Process

### Design Direction
I built Cartly with an **electric-cyan (`#1EA7E1`), jet-ink (`#111317`), and crisp white** street-editorial aesthetic—avoiding generic soft-shadow dashboard templates. Display headers use condensed uppercase `Barlow Condensed`, pricing/forms use clean tabular `Inter`, and coupon codes/order IDs use `Space Mono`. Signature motifs—striped diagonal bands, scrolling ticker tape, barcode drop tickets, sharp `2px` ink borders, and pill CTAs—connect all 5 screens into one cohesive brand. On **Checkout (Screen 04)**, I deliberately dialed back decorative elements so the payment screen feels calm, clear, and trustworthy.

### Key Engineering Decisions & Trade-offs
- **Single source of truth for pricing:** Every screen reads totals from `calculateOrderTotals(bag, appliedCoupon)` inside `CartProvider`—no duplicated math, zero drift between Bag, Checkout, and Success.
- **Synchronous coupon reconciliation (no `setState`-in-effect):** Instead of clearing invalid coupons inside a `useEffect` (which causes an extra flash render and triggers React 19 lint rules), every bag mutation and initial `localStorage` hydration passes through a pure `resolveBagAndCoupon` helper.
- **Bag cleared on order placement:** After snapshotting the order details into `orders` in `localStorage`, Checkout immediately clears the bag and coupon so `/success` shows **`BAG 0`** and refreshing still preserves the complete receipt.
- **Accessibility & contrast first:** Electric cyan (`#1EA7E1`) backgrounds are always paired with `#111317` ink text (~7:1 contrast), never low-contrast white text. Interactive chips use `aria-pressed`, errors use `role="alert"`, animations honor `prefers-reduced-motion`, and the mobile sticky Pay bar uses `sticky bottom-0` so it stops cleanly above the mandatory footer.
- **Data security discipline:** Card numbers and CVVs live strictly in ephemeral React component state and are discarded after order placement—only masked labels (`Visa •••• 1111`) are saved.

### What I Would Improve With More Time
- Add a product detail drawer/modal with multi-angle image gallery and size guide.
- Wire wishlist persistence and "Move to wishlist" from Bag items.
- Add automated Playwright end-to-end tests covering mobile `360px` and desktop `1440px` flows.
- Support order history view and downloadable PDF receipts instead of plain text.

---

Made with ❤️ by Mohammed Atif Sayed

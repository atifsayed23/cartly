import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Loader2,
  Lock,
  RotateCcw,
  ShoppingBag,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AddressSection } from '../components/AddressSection.jsx';
import { OrderShatterOverlay } from '../components/OrderShatterOverlay.jsx';
import { PaymentSection } from '../components/PaymentSection.jsx';
import { PriceBreakdown } from '../components/PriceBreakdown.jsx';
import { useCart } from '../context/cartContext.js';
import {
  maskCardDisplay,
  UPI_APPS,
  validateCard,
  validateNetBanking,
  validateUpi,
} from '../utils/paymentValidation.js';
import { formatINR } from '../utils/pricing.js';
import { getVariantImage } from '../utils/variantVisuals.js';

export function CheckoutPage() {
  const navigate = useNavigate();
  const {
    bag,
    totals,
    appliedCoupon,
    addresses,
    selectedAddress,
    selectAddress,
    addAddress,
    placeOrder,
    clearBag,
    lastPaymentMethod,
    setLastPaymentMethod,
  } = useCart();

  const [chosenMethod, setChosenMethod] = useState(lastPaymentMethod || 'upi');
  const activeMethod = chosenMethod === 'cod' && !totals.codAvailable ? 'upi' : chosenMethod;

  const [upiApp, setUpiApp] = useState('gpay');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [selectedBank, setSelectedBank] = useState('');
  const [touched, setTouched] = useState({});
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const [isShattering, setIsShattering] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const submittingRef = useRef(false);
  const timerRef = useRef(null);
  const checkoutSectionRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const upiValidation = useMemo(() => validateUpi(upiId, upiApp), [upiApp, upiId]);
  const cardValidation = useMemo(() => validateCard(card), [card]);
  const netBankingValidation = useMemo(() => validateNetBanking(selectedBank), [selectedBank]);

  const isPaymentValid = useMemo(() => {
    if (activeMethod === 'upi') return upiValidation.valid;
    if (activeMethod === 'card') return cardValidation.valid;
    if (activeMethod === 'netbanking') return netBankingValidation.valid;
    if (activeMethod === 'cod') return totals.codAvailable;
    return false;
  }, [
    activeMethod,
    cardValidation.valid,
    netBankingValidation.valid,
    totals.codAvailable,
    upiValidation.valid,
  ]);

  const canSubmit = Boolean(selectedAddress) && isPaymentValid && !isProcessing && bag.length > 0;

  function handleTouch(field) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function handleMethodChange(methodId) {
    setChosenMethod(methodId);
    setLastPaymentMethod(methodId);
    setPaymentError('');
  }

  function handleCardChange(field, value) {
    setCard((prev) => ({ ...prev, [field]: value }));
    if (paymentError) setPaymentError('');
  }

  function buildPaymentMeta() {
    if (activeMethod === 'upi') {
      const appName = UPI_APPS.find((a) => a.id === upiApp)?.name ?? 'UPI';
      return { paymentMethod: 'upi', paymentDetail: `${appName} (${upiId.trim()})` };
    }
    if (activeMethod === 'card') {
      return {
        paymentMethod: 'card',
        paymentDetail: maskCardDisplay(card.number, cardValidation.network),
      };
    }
    if (activeMethod === 'netbanking') {
      return {
        paymentMethod: 'netbanking',
        paymentDetail: `Net Banking · ${netBankingValidation.bank?.name ?? selectedBank}`,
      };
    }
    return { paymentMethod: 'cod', paymentDetail: 'Cash on Delivery' };
  }

  function handlePay() {
    if (!canSubmit || submittingRef.current) return;

    submittingRef.current = true;
    setIsProcessing(true);
    setPaymentError('');

    timerRef.current = setTimeout(() => {
      if (activeMethod === 'upi' && upiId.trim().toLowerCase() === 'fail@upi') {
        submittingRef.current = false;
        setIsProcessing(false);
        setPaymentError(
          'Payment failed for fail@upi (simulated bank decline). No money was deducted. Try another UPI ID or retry.'
        );
        return;
      }

      const { paymentMethod, paymentDetail } = buildPaymentMeta();
      placeOrder({
        paymentMethod,
        paymentDetail,
        address: selectedAddress,
      });
      clearBag();

      setIsProcessing(false);
      setIsShattering(true);
    }, 900);
  }

  const handleShatterComplete = useCallback(() => {
    submittingRef.current = false;
    navigate('/success', { replace: true, state: { fromOrderShatter: true } });
  }, [navigate]);

  const payButtonLabel =
    activeMethod === 'cod'
      ? `Place order · ${formatINR(totals.total)}`
      : `Pay ${formatINR(totals.total)}`;

  if (bag.length === 0 && !isShattering) {
    return (
      <section className="mx-auto flex max-w-lg flex-col items-center justify-center border-2 border-dashed border-[#111317] bg-[#fbf7f0] px-6 py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center border-2 border-[#111317] bg-[#1ea7e1] text-[#111317]">
          <ShoppingBag className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1
          className="mt-5 text-3xl font-black uppercase tracking-tight text-[#111317]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Nothing to check out
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Add items to your bag before heading to checkout.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-[#111317] bg-[#111317] px-7 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#1ea7e1] hover:text-[#111317]"
        >
          Browse products
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>
    );
  }

  return (
    <>
      <OrderShatterOverlay
        active={isShattering}
        targetRef={checkoutSectionRef}
        onComplete={handleShatterComplete}
      />
      <section
        ref={checkoutSectionRef}
        aria-labelledby="checkout-heading"
        className={`space-y-6 ${isShattering ? 'invisible' : ''}`}
      >
      <div className="flex flex-col gap-2 border-b-2 border-[#111317] pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-block bg-[#1ea7e1] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-[#111317]">
            Step 04 &middot; Checkout
          </p>
          <h1
            id="checkout-heading"
            className="mt-2 text-4xl font-black uppercase leading-none tracking-tight sm:text-5xl"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Checkout &amp; Payment
          </h1>
        </div>
        <Link
          to="/bag"
          className="inline-flex min-h-10 items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#111317] hover:text-[#0b6f9d]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to bag
        </Link>
      </div>

      {/* Collapsible mobile order summary */}
      <div className="overflow-hidden border-2 border-[#111317] bg-[#fbf7f0] lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((prev) => !prev)}
          aria-expanded={mobileSummaryOpen}
          className="flex min-h-14 w-full cursor-pointer items-center justify-between px-4 text-left text-sm font-bold text-[#111317]"
        >
          <span className="inline-flex items-center gap-2 uppercase tracking-wide">
            Order summary ({totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'})
            {mobileSummaryOpen ? (
              <ChevronUp className="h-4 w-4 text-neutral-600" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-neutral-600" aria-hidden="true" />
            )}
          </span>
          <span className="text-base font-extrabold">{formatINR(totals.total)}</span>
        </button>

        {mobileSummaryOpen && (
          <div className="space-y-4 border-t border-neutral-200 p-4">
            <ul className="space-y-2.5">
              {bag.map((item) => (
                <li key={item.key} className="flex items-center gap-3 text-xs">
                  <img
                    src={getVariantImage(item.productId, item.variant, item.image)}
                    alt={`${item.brand} ${item.name} in ${item.variant}`}
                    className="h-12 w-10 shrink-0 border border-neutral-200 bg-[#e8e0d2] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[#111317]">{item.name}</p>
                    <p className="text-neutral-500">
                      {item.variant} &times; {item.quantity}
                    </p>
                  </div>
                  <p className="font-bold text-[#111317]">
                    {formatINR(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
            <PriceBreakdown totals={totals} appliedCoupon={appliedCoupon} title="Payment summary" />
          </div>
        )}
      </div>

      {/* Simulated payment error banner */}
      {paymentError && (
        <div
          role="alert"
          className="flex flex-col gap-3 border-2 border-red-600 bg-red-50 p-4 text-sm font-medium text-red-950 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
            <p>{paymentError}</p>
          </div>
          <button
            type="button"
            onClick={handlePay}
            disabled={!canSubmit}
            className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-red-700 px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-5">
          <AddressSection
            addresses={addresses}
            selectedAddress={selectedAddress}
            onSelectAddress={selectAddress}
            onAddAddress={addAddress}
          />

          <PaymentSection
            activeMethod={activeMethod}
            onMethodChange={handleMethodChange}
            codAvailable={totals.codAvailable}
            upiApp={upiApp}
            onUpiAppChange={(appId) => {
              setUpiApp(appId);
              if (paymentError) setPaymentError('');
            }}
            upiId={upiId}
            onUpiIdChange={(value) => {
              setUpiId(value);
              if (paymentError) setPaymentError('');
            }}
            upiValidation={upiValidation}
            card={card}
            onCardChange={handleCardChange}
            cardValidation={cardValidation}
            selectedBank={selectedBank}
            onBankChange={(code) => {
              setSelectedBank(code);
              setTouched((prev) => ({ ...prev, bank: true }));
              if (paymentError) setPaymentError('');
            }}
            netBankingValidation={netBankingValidation}
            touched={touched}
            onTouch={handleTouch}
          />
        </div>

        {/* Desktop sticky side panel */}
        <aside className="hidden space-y-4 lg:sticky lg:top-24 lg:block">
          <div className="border-2 border-[#111317] bg-[#fbf7f0] p-5">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h2
                className="text-xl font-black uppercase tracking-wide text-[#111317]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Order items
              </h2>
              <Link
                to="/bag"
                className="font-mono text-xs font-bold uppercase text-[#0b6f9d] hover:underline"
              >
                Edit bag
              </Link>
            </div>
            <ul className="mt-3 max-h-60 space-y-3 overflow-y-auto pr-1">
              {bag.map((item) => (
                <li key={item.key} className="flex items-center gap-3 text-sm">
                  <img
                    src={getVariantImage(item.productId, item.variant, item.image)}
                    alt={`${item.brand} ${item.name} in ${item.variant}`}
                    className="h-14 w-12 shrink-0 border border-neutral-200 bg-[#e8e0d2] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[#111317]">{item.name}</p>
                    <p className="text-xs text-neutral-500">
                      {item.variant} &times; {item.quantity}
                    </p>
                  </div>
                  <p className="shrink-0 font-bold text-[#111317]">
                    {formatINR(item.price * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <PriceBreakdown totals={totals} appliedCoupon={appliedCoupon} title="Order summary" />

          <button
            type="button"
            onClick={handlePay}
            disabled={!canSubmit}
            aria-busy={isProcessing}
            className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#111317] bg-[#111317] px-6 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#1ea7e1] hover:text-[#111317] disabled:cursor-not-allowed disabled:border-neutral-300 disabled:bg-neutral-200 disabled:text-neutral-500"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Processing payment…
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                {payButtonLabel}
              </>
            )}
          </button>

          {!selectedAddress && (
            <p className="text-center text-xs font-semibold text-red-700">
              Add or select a delivery address to continue.
            </p>
          )}
        </aside>
      </div>

      {/* Mobile sticky bottom Pay bar (stops cleanly above Footer) */}
      <div className="sticky right-0 bottom-0 left-0 z-20 -mx-4 mt-6 border-t-2 border-[#111317] bg-[#fbf7f0] p-3 shadow-[0_-4px_14px_rgba(17,19,23,0.08)] sm:-mx-6 lg:hidden">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-neutral-500">
              Total payable
            </p>
            <p className="text-lg font-extrabold text-[#111317]">{formatINR(totals.total)}</p>
          </div>
          <button
            type="button"
            onClick={handlePay}
            disabled={!canSubmit}
            aria-busy={isProcessing}
            className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#111317] bg-[#111317] px-4 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#1ea7e1] hover:text-[#111317] disabled:cursor-not-allowed disabled:border-neutral-300 disabled:bg-neutral-200 disabled:text-neutral-500"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Processing…
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                {payButtonLabel}
              </>
            )}
          </button>
        </div>
      </div>
    </section>
    </>
  );
}

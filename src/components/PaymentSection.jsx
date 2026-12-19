import { Banknote, Building2, Check, CreditCard, Lock, Smartphone } from 'lucide-react';
import {
  ALL_BANKS,
  formatCardNumber,
  formatExpiry,
  POPULAR_BANKS,
  UPI_APPS,
} from '../utils/paymentValidation.js';
import { COD_MAX_LIMIT, formatINR } from '../utils/pricing.js';

const METHOD_TABS = [
  { id: 'upi', label: 'UPI', subtitle: 'GPay, PhonePe, Paytm', icon: Smartphone },
  { id: 'card', label: 'Card', subtitle: 'Visa, Mastercard, RuPay', icon: CreditCard },
  { id: 'netbanking', label: 'Net banking', subtitle: 'All major Indian banks', icon: Building2 },
  { id: 'cod', label: 'Cash on delivery', subtitle: 'Pay when order arrives', icon: Banknote },
];

export function PaymentSection({
  activeMethod,
  onMethodChange,
  codAvailable,
  upiApp,
  onUpiAppChange,
  upiId,
  onUpiIdChange,
  upiValidation,
  card,
  onCardChange,
  cardValidation,
  selectedBank,
  onBankChange,
  netBankingValidation,
  touched,
  onTouch,
}) {
  const showUpiError = touched.upiId && Boolean(upiValidation.errors.upiId);
  const showCardNumberError = touched.cardNumber && Boolean(cardValidation.errors.number);
  const showCardExpiryError = touched.cardExpiry && Boolean(cardValidation.errors.expiry);
  const showCardCvvError = touched.cardCvv && Boolean(cardValidation.errors.cvv);
  const showCardNameError = touched.cardName && Boolean(cardValidation.errors.name);

  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-neutral-900">Payment method</h2>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-neutral-500">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Demo &middot; mocked securely
        </span>
      </div>

      {/* Method selector */}
      <div
        className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2"
        role="radiogroup"
        aria-label="Choose a payment method"
      >
        {METHOD_TABS.map((method) => {
          const Icon = method.icon;
          const isDisabled = method.id === 'cod' && !codAvailable;
          const isSelected = activeMethod === method.id && !isDisabled;

          return (
            <button
              key={method.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              disabled={isDisabled}
              onClick={() => onMethodChange(method.id)}
              className={`flex min-h-16 items-center gap-3 rounded-xl border p-3.5 text-left transition-colors ${
                isDisabled
                  ? 'cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400'
                  : isSelected
                    ? 'cursor-pointer border-neutral-900 bg-neutral-900 text-white'
                    : 'cursor-pointer border-neutral-200 bg-white text-neutral-900 hover:border-neutral-400'
              }`}
            >
              <Icon
                className={`h-5 w-5 shrink-0 ${
                  isDisabled
                    ? 'text-neutral-400'
                    : isSelected
                      ? 'text-orange-400'
                      : 'text-neutral-700'
                }`}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{method.label}</p>
                <p
                  className={`truncate text-xs ${
                    isDisabled
                      ? 'text-neutral-400'
                      : isSelected
                        ? 'text-neutral-300'
                        : 'text-neutral-500'
                  }`}
                >
                  {isDisabled ? `Only under ${formatINR(COD_MAX_LIMIT)}` : method.subtitle}
                </p>
              </div>
              {isSelected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {!codAvailable && (
        <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-medium text-amber-900">
          Cash on Delivery is available only for orders strictly under {formatINR(COD_MAX_LIMIT)}.
          Please pay using UPI, Card, or Net Banking.
        </p>
      )}

      {/* Active method form */}
      <div className="mt-5 border-t border-neutral-200 pt-5">
        {activeMethod === 'upi' && (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Choose UPI app
              </p>
              <div className="grid grid-cols-3 gap-2.5" role="radiogroup" aria-label="UPI app">
                {UPI_APPS.map((app) => {
                  const isSelected = upiApp === app.id;
                  return (
                    <button
                      key={app.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onUpiAppChange(app.id)}
                      className={`flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-colors ${
                        isSelected
                          ? 'border-neutral-900 bg-neutral-50 font-semibold text-neutral-900 ring-1 ring-neutral-900'
                          : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400'
                      }`}
                    >
                      <span className="text-xs font-semibold sm:text-sm">{app.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="upi-id-input" className="mb-1.5 block text-sm font-semibold text-neutral-900">
                Enter UPI ID
              </label>
              <input
                id="upi-id-input"
                type="text"
                value={upiId}
                onChange={(e) => onUpiIdChange(e.target.value)}
                onBlur={() => onTouch('upiId')}
                placeholder={`name${UPI_APPS.find((a) => a.id === upiApp)?.suffix ?? '@okhdfcbank'}`}
                autoComplete="off"
                aria-invalid={showUpiError}
                aria-describedby="upi-id-help"
                className={`min-h-11 w-full rounded-xl border bg-white px-4 text-sm text-neutral-900 ${
                  showUpiError ? 'border-red-500' : 'border-neutral-300 hover:border-neutral-400'
                }`}
              />
              {showUpiError ? (
                <p id="upi-id-help" role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                  {upiValidation.errors.upiId}
                </p>
              ) : (
                <p id="upi-id-help" className="mt-1.5 text-xs text-neutral-500">
                  Format: name@bank (demo tip: enter <code className="font-mono">fail@upi</code> to
                  test payment failure &amp; retry).
                </p>
              )}
            </div>
          </div>
        )}

        {activeMethod === 'card' && (
          <div className="space-y-4">
            <p className="rounded-xl bg-neutral-50 px-3.5 py-2.5 text-xs text-neutral-600">
              Demo only &mdash; card details are never stored or sent anywhere. Try{' '}
              <code className="font-mono font-semibold text-neutral-800">4111 1111 1111 1111</code>{' '}
              (Visa) or{' '}
              <code className="font-mono font-semibold text-neutral-800">5500 0000 0000 0004</code>{' '}
              (Mastercard).
            </p>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="card-number-input" className="text-sm font-semibold text-neutral-900">
                  Card number
                </label>
                {cardValidation.network && (
                  <span className="rounded-full bg-neutral-900 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-white">
                    {cardValidation.network}
                  </span>
                )}
              </div>
              <input
                id="card-number-input"
                type="text"
                inputMode="numeric"
                maxLength={19}
                value={card.number}
                onChange={(e) => onCardChange('number', formatCardNumber(e.target.value))}
                onBlur={() => onTouch('cardNumber')}
                placeholder="1234 5678 9012 3456"
                autoComplete="cc-number"
                aria-invalid={showCardNumberError}
                className={`min-h-11 w-full rounded-xl border bg-white px-4 font-mono text-sm tracking-wider text-neutral-900 ${
                  showCardNumberError
                    ? 'border-red-500'
                    : 'border-neutral-300 hover:border-neutral-400'
                }`}
              />
              {showCardNumberError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                  {cardValidation.errors.number}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="card-expiry-input" className="mb-1.5 block text-sm font-semibold text-neutral-900">
                  Expiry (MM/YY)
                </label>
                <input
                  id="card-expiry-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={card.expiry}
                  onChange={(e) => onCardChange('expiry', formatExpiry(e.target.value))}
                  onBlur={() => onTouch('cardExpiry')}
                  placeholder="08/29"
                  autoComplete="cc-exp"
                  aria-invalid={showCardExpiryError}
                  className={`min-h-11 w-full rounded-xl border bg-white px-4 font-mono text-sm text-neutral-900 ${
                    showCardExpiryError
                      ? 'border-red-500'
                      : 'border-neutral-300 hover:border-neutral-400'
                  }`}
                />
                {showCardExpiryError && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                    {cardValidation.errors.expiry}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="card-cvv-input" className="mb-1.5 block text-sm font-semibold text-neutral-900">
                  CVV
                </label>
                <input
                  id="card-cvv-input"
                  type="password"
                  inputMode="numeric"
                  maxLength={3}
                  value={card.cvv}
                  onChange={(e) =>
                    onCardChange('cvv', e.target.value.replace(/\D/g, '').slice(0, 3))
                  }
                  onBlur={() => onTouch('cardCvv')}
                  placeholder="123"
                  autoComplete="cc-csc"
                  aria-invalid={showCardCvvError}
                  className={`min-h-11 w-full rounded-xl border bg-white px-4 font-mono text-sm text-neutral-900 ${
                    showCardCvvError
                      ? 'border-red-500'
                      : 'border-neutral-300 hover:border-neutral-400'
                  }`}
                />
                {showCardCvvError && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                    {cardValidation.errors.cvv}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="card-name-input" className="mb-1.5 block text-sm font-semibold text-neutral-900">
                Name on card
              </label>
              <input
                id="card-name-input"
                type="text"
                value={card.name}
                onChange={(e) => onCardChange('name', e.target.value)}
                onBlur={() => onTouch('cardName')}
                placeholder="Mohammed Atif Sayed"
                autoComplete="cc-name"
                aria-invalid={showCardNameError}
                className={`min-h-11 w-full rounded-xl border bg-white px-4 text-sm text-neutral-900 ${
                  showCardNameError
                    ? 'border-red-500'
                    : 'border-neutral-300 hover:border-neutral-400'
                }`}
              />
              {showCardNameError && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                  {cardValidation.errors.name}
                </p>
              )}
            </div>
          </div>
        )}

        {activeMethod === 'netbanking' && (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                Popular banks
              </p>
              <div
                className="grid grid-cols-2 gap-2 sm:grid-cols-3"
                role="radiogroup"
                aria-label="Popular banks"
              >
                {POPULAR_BANKS.map((bank) => {
                  const isSelected = selectedBank === bank.code;
                  return (
                    <button
                      key={bank.code}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => onBankChange(bank.code)}
                      className={`min-h-11 cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'border-neutral-900 bg-neutral-900 text-white'
                          : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-400'
                      }`}
                    >
                      {bank.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label htmlFor="all-banks-select" className="mb-1.5 block text-sm font-semibold text-neutral-900">
                Or select from all banks
              </label>
              <select
                id="all-banks-select"
                value={selectedBank}
                onChange={(e) => onBankChange(e.target.value)}
                className="min-h-11 w-full cursor-pointer rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-900 hover:border-neutral-400"
              >
                <option value="">Choose your bank…</option>
                {ALL_BANKS.map((bank) => (
                  <option key={bank.code} value={bank.code}>
                    {bank.name}
                  </option>
                ))}
              </select>
              {touched.bank && !netBankingValidation.valid && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-700">
                  {netBankingValidation.error}
                </p>
              )}
            </div>
          </div>
        )}

        {activeMethod === 'cod' && codAvailable && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            <p className="font-semibold">Cash on Delivery available</p>
            <p className="mt-1 text-xs text-emerald-800">
              Pay in cash or via UPI QR right at your doorstep when your order arrives. Eligible
              because your total is under {formatINR(COD_MAX_LIMIT)}.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

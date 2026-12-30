import { usePos } from './PosContext.jsx';
import { useLocalization } from '../../i18n/Localization.jsx';

export default function PosCheckout() {
  const { t, formatCurrency, isArabic } = useLocalization();
  const { 
    subtotal, total, invoiceDiscount,
    invoiceDiscountType, setInvoiceDiscountType,
    invoiceDiscountValue, setInvoiceDiscountValue,
    paymentMethod, setPaymentMethod,
    paymentStatus, setPaymentStatus,
    amountPaid, setAmountPaid, 
    changeAmount, remainingBalance, guestDebtBlocked,
    canCheckout, handleCheckout, processing,
    error, successMessage
  } = usePos();

  return (
    <div className="card-footer pos-checkout">
      {/* Row 1: Subtotal & Invoice Discount */}
      <div className="pos-checkout-summary-row">
        <div className="pos-checkout-subtotal">
          <span className="pos-checkout-label">{t('subtotal') || 'Subtotal'}</span>
          <span className="pos-checkout-subtotal-val">{formatCurrency(subtotal)}</span>
        </div>

        <div className="pos-inline-discount">
          <span className="pos-inline-discount-label">{t('invoiceDiscount') || 'Discount'}</span>
          <div className="pos-discount-group">
            <select
              className="pos-discount-select"
              value={invoiceDiscountType}
              onChange={(e) => setInvoiceDiscountType(e.target.value)}
              aria-label={t('invoiceDiscount') || 'Discount type'}
            >
              <option value="fixed">{isArabic ? 'ج.م' : 'EGP'}</option>
              <option value="percentage">%</option>
            </select>
            <input
              type="number"
              className="pos-discount-input"
              value={invoiceDiscountValue}
              onChange={(e) => setInvoiceDiscountValue(e.target.value)}
              min="0"
              step="1"
              placeholder="0"
              aria-label={t('invoiceDiscount') || 'Discount value'}
            />
          </div>
        </div>
      </div>

      {invoiceDiscount > 0 && (
        <div className="pos-checkout-pill is-success">
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5L20 7"/></svg>
            {t('discountApplied') || 'Discount'}
          </span>
          <span>- {formatCurrency(invoiceDiscount)}</span>
        </div>
      )}

      {/* Row 2: Payment Method & Full/Partial Switch */}
      <div className="pos-payment-controls-row">
        <div className="pos-method-group" role="radiogroup" aria-label={t('paymentMethodLabel') || 'Payment method'}>
          {['cash', 'card', 'fawry'].map((method) => (
            <label
              key={method}
              className={`pos-method-pill ${paymentMethod === method ? 'active' : ''}`}
            >
              <input
                type="radio"
                name="paymentMethod"
                checked={paymentMethod === method}
                onChange={() => setPaymentMethod(method)}
                className="sr-only"
              />
              {method === 'cash' && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/></svg>}
              {method === 'card' && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>}
              {method === 'fawry' && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 18h1"/><path d="M13 18h3"/><path d="M8 14h8"/></svg>}
              <span>{t(method) || method.charAt(0).toUpperCase() + method.slice(1)}</span>
            </label>
          ))}
        </div>

        <div className="pos-mode-switch">
          <button
            type="button"
            className={`pos-mode-btn ${paymentStatus === 'full' ? 'active' : ''}`}
            onClick={() => setPaymentStatus('full')}
          >
            {isArabic ? 'كامل' : 'Full'}
          </button>
          <button
            type="button"
            className={`pos-mode-btn ${paymentStatus === 'partial' ? 'active' : ''}`}
            onClick={() => setPaymentStatus('partial')}
          >
            {isArabic ? 'جزئي' : 'Partial'}
          </button>
        </div>
      </div>

      {/* Row 3: Amount Received + Change / Debt Badge */}
      <div className="pos-amount-row">
        <div className="pos-amount-field">
          <label className="pos-amount-label" htmlFor="pos-amount-paid-input">
            {paymentStatus === 'partial'
              ? (t('amountPaidNow') || 'Amount Paid Now')
              : (t('amountReceived') || 'Amount Received')}
          </label>
          <div className="pos-amount-input-wrap">
            <span className="pos-amount-currency">{isArabic ? 'ج.م' : 'EGP'}</span>
            <input
              id="pos-amount-paid-input"
              type="number"
              className="pos-amount-input"
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              min="0"
              step="0.01"
              placeholder={total > 0 ? total.toFixed(2) : '0.00'}
            />
          </div>
        </div>

        {paymentStatus === 'partial' ? (
          <div className="pos-status-metric is-danger">
            <span>{t('remainingBalance') || 'Remaining'}</span>
            <strong>{formatCurrency(remainingBalance)}</strong>
          </div>
        ) : changeAmount > 0 ? (
          <div className="pos-status-metric is-success">
            <span>{t('changeDue') || t('change') || 'Change'}</span>
            <strong>{formatCurrency(changeAmount)}</strong>
          </div>
        ) : null}
      </div>

      {paymentStatus === 'partial' && guestDebtBlocked && (
        <div className="pos-checkout-pill is-danger">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <span>{t('guestDebtError') || 'Guest customers cannot create debt. Select a customer.'}</span>
        </div>
      )}

      {error && (
        <div className="pos-checkout-pill is-danger">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <span>{error}</span>
        </div>
      )}
      {successMessage && (
        <div className="pos-checkout-pill is-success">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          <span>{successMessage}</span>
        </div>
      )}

      {/* Row 4: Total & Primary Checkout Button */}
      <div className="pos-checkout-action-bar">
        <div className="pos-grand-total">
          <span className="pos-grand-total-label">{t('total') || 'Total'}</span>
          <span className="pos-grand-total-value">{formatCurrency(total)}</span>
        </div>
        <button
          type="button"
          className="pos-checkout-btn"
          disabled={!canCheckout}
          onClick={handleCheckout}
        >
          {processing ? (
            <span>{t('processing') || 'Processing...'}</span>
          ) : (
            <>
              <span>{t('checkout') || 'Complete Sale'}</span>
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                style={isArabic ? { transform: 'rotate(180deg)' } : undefined}
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

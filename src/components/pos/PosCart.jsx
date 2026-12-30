import { usePos } from './PosContext.jsx';
import { useLocalization } from '../../i18n/Localization.jsx';
import PosCartItem from './PosCartItem.jsx';
import PosCheckout from './PosCheckout.jsx';
import PosCustomerSelector from './PosCustomerSelector.jsx';
import { useState } from 'react';

export default function PosCart() {
  const { t } = useLocalization();
  const { cart, clearCart, processing, holdCartLocally } = usePos();
  const [holding, setHolding] = useState(false);

  const handleHoldCart = async () => {
    if (cart.length === 0) return;
    setHolding(true);
    try {
      await holdCartLocally();
    } catch (err) {
      alert(err.message || 'Failed to hold cart');
    } finally {
      setHolding(false);
    }
  };

  const cartItemCount = cart.reduce((acc, item) => acc + (item.qty || 1), 0);

  return (
    <div className="card pos-cart-panel">
      <div className="card-header pos-cart-header">
        <h2 className="pos-cart-title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--primary)', flexShrink: 0 }}><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
          <span>{t('currentSale') || 'Current Sale'}</span>
          {cartItemCount > 0 && (
            <span className="pos-cart-count-badge" aria-label={`${cartItemCount}`}>
              {cartItemCount}
            </span>
          )}
        </h2>
        <div className="pos-cart-header-actions">
          <button
            type="button"
            className="btn btn-outline btn-sm pos-header-btn"
            onClick={handleHoldCart}
            disabled={cart.length === 0 || processing || holding}
          >
            {holding ? t('holding') : t('holdCart')}
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm pos-header-btn pos-header-btn-clear"
            onClick={clearCart}
            disabled={cart.length === 0 || processing || holding}
          >
            {t('clearSale')}
          </button>
        </div>
      </div>

      <div className="pos-cart-customer">
        <PosCustomerSelector />
      </div>

      <div className="card-body pos-cart-scroll">
        {cart.length === 0 ? (
          <div className="pos-cart-empty">
            <div className="pos-cart-empty-icon">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
            </div>
            <div>
              <p className="pos-cart-empty-title">{t('cartEmptyTitle')}</p>
              <p className="pos-cart-empty-desc">{t('cartEmptyDesc')}</p>
            </div>
          </div>
        ) : (
          <div className="pos-cart-list">
            {cart.map((item) => (
              <PosCartItem key={item.product.id} item={item} />
            ))}
          </div>
        )}
      </div>

      <PosCheckout />
    </div>
  );
}

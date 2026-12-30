import { usePos } from './PosContext.jsx';
import { useLocalization } from '../../i18n/Localization.jsx';

export default function PosCartItem({ item }) {
  const { productName, t, formatCurrency, isArabic } = useLocalization();
  const { updateQty, setQty, removeFromCart, updateItemDiscount } = usePos();
  
  const handleQtyChange = (e) => {
    const val = parseInt(e.target.value, 10);
    if (!isNaN(val) && val > 0) {
      setQty(item.product.id, val);
    }
  };

  const lineSubtotal = item.product.price * item.qty;
  
  let displayLineTotal = lineSubtotal;
  let discountAmount = 0;
  if (item.discountValue > 0) {
    if (item.discountType === 'percentage') {
      discountAmount = (lineSubtotal * item.discountValue) / 100;
    } else {
      discountAmount = item.discountValue;
    }
    displayLineTotal = Math.max(0, lineSubtotal - discountAmount);
  }

  const atMaxStock = item.qty >= item.product.stock;

  return (
    <div className="pos-cart-item">
      <div className="pos-cart-item-top">
        <div className="pos-cart-item-info">
          <p className="pos-cart-item-name" title={productName(item.product)}>
            {productName(item.product)}
          </p>
          <div className="pos-cart-item-meta">
            {item.product.sku && (
              <span className="pos-cart-item-sku">{item.product.sku}</span>
            )}
            <span className="pos-cart-item-unit">
              {formatCurrency(item.product.price)} / {t('unit') || (isArabic ? 'قطعة' : 'unit')}
            </span>
            <span className={`pos-cart-item-stock ${atMaxStock ? 'is-max' : ''}`}>
              {isArabic ? `متوفر: ${item.product.stock}` : `Stock: ${item.product.stock}`}
            </span>
          </div>
        </div>

        <div className="pos-cart-item-price-col">
          <div className="pos-cart-item-prices">
            {discountAmount > 0 && (
              <span className="pos-cart-item-strike">
                {formatCurrency(lineSubtotal)}
              </span>
            )}
            <span className={`pos-cart-item-total ${discountAmount > 0 ? 'is-discounted' : ''}`}>
              {formatCurrency(displayLineTotal)}
            </span>
          </div>
          <button
            type="button"
            className="pos-cart-item-remove"
            onClick={() => removeFromCart(item.product.id)}
            title={t('remove') || (isArabic ? 'حذف الصنف' : 'Remove item')}
            aria-label={t('remove') || (isArabic ? 'حذف الصنف' : 'Remove item')}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </button>
        </div>
      </div>

      <div className="pos-cart-item-bottom">
        {/* Quantity Stepper */}
        <div className="pos-qty-stepper">
          <button
            type="button"
            className="pos-qty-btn"
            onClick={() => updateQty(item.product.id, -1)}
            aria-label={isArabic ? 'تقليل الكمية' : 'Decrease quantity'}
          >
            −
          </button>
          <input
            type="number"
            className="pos-qty-input"
            value={item.qty}
            onChange={handleQtyChange}
            min="1"
            max={item.product.stock}
            aria-label={isArabic ? 'الكمية' : 'Quantity'}
          />
          <button
            type="button"
            className="pos-qty-btn"
            onClick={() => updateQty(item.product.id, 1)}
            disabled={atMaxStock}
            aria-label={isArabic ? 'زيادة الكمية' : 'Increase quantity'}
          >
            +
          </button>
        </div>

        {/* Inline Line Discount */}
        <div className="pos-inline-discount">
          <span className="pos-inline-discount-label">{t('discount') || (isArabic ? 'خصم' : 'Disc')}:</span>
          <div className="pos-discount-group">
            <select
              className="pos-discount-select"
              value={item.discountType || 'fixed'}
              onChange={(e) => updateItemDiscount(item.product.id, e.target.value, item.discountValue)}
              aria-label={isArabic ? 'نوع الخصم' : 'Discount type'}
            >
              <option value="fixed">{isArabic ? 'ج.م' : 'EGP'}</option>
              <option value="percentage">%</option>
            </select>
            <input
              type="number"
              className="pos-discount-input"
              placeholder="0"
              value={item.discountValue || ''}
              onChange={(e) => updateItemDiscount(item.product.id, item.discountType || 'fixed', e.target.value)}
              min="0"
              aria-label={isArabic ? 'قيمة الخصم' : 'Discount value'}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

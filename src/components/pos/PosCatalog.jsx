import { usePos } from './PosContext.jsx';
import { useLocalization } from '../../i18n/Localization.jsx';
import PosProductCard from './PosProductCard.jsx';

export default function PosCatalog() {
  const { t, isArabic } = useLocalization();
  const { 
    search, setSearch, 
    filteredProducts, 
    loading, 
    addToCart,
    handleBarcodeScan
  } = usePos();

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const raw = search.trim();
      if (!raw) return;

      const matched = handleBarcodeScan(raw);
      if (!matched && filteredProducts.length === 1 && filteredProducts[0].stock > 0) {
        addToCart(filteredProducts[0]);
        setSearch('');
      }
    }
  };

  return (
    <div className="card pos-catalog-panel" style={{ flex: 2, display: 'flex', flexDirection: 'column', overflow: 'hidden', minHeight: 0 }}>
      <div className="card-header" style={{ flexShrink: 0, borderBottom: '1px solid var(--border-color, var(--border))', paddingBottom: '1rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <input
          type="search"
          className="input"
          placeholder={t('searchProducts') + (isArabic ? ' (الاسم، الباركود، الكود - امسح واضغط إدخال)...' : ' (Name, SKU, Barcode - Scan & Enter)...')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
          style={{ flex: 1 }}
        />
        {/* Categories/Brands filters can be added here in the future */}
      </div>
      
      <div className="card-body pos-catalog-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '1rem', background: 'var(--bg-color, var(--bg))' }}>
        {loading ? (
          <p>{t('loading')}...</p>
        ) : filteredProducts.length === 0 ? (
          <p style={{ color: 'var(--muted)', textAlign: 'center', marginTop: '2rem' }}>{t('noProductsFound') || (isArabic ? 'لم يتم العثور على منتجات.' : 'No products found.')}</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem' }}>
            {filteredProducts.map((p) => (
              <PosProductCard key={p.id} product={p} onAdd={() => addToCart(p)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

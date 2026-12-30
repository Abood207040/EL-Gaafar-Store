// src/pages/admin/AdminProductsPage.jsx
import { useEffect, useMemo, useState } from 'react';
import { StockBadge } from '../../components/ui/StatusBadge.jsx';
import useCatalogOptions from '../../hooks/useCatalogOptions.js';
import { useLocalization } from '../../i18n/Localization.jsx';
import { deleteAdminProduct, listAdminProducts, bulkDeactivateProducts } from '../../services/productsService.js';
import { getPaginationItems } from '../../utils/pagination.js';
import PrintBarcodesModal from './PrintBarcodesModal.jsx';

export default function AdminProductsPage({ navigate }) {
  const { categories } = useCatalogOptions();
  const { t, isArabic, formatCurrency, translateCategory, productName, productAltName } = useLocalization();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [categoryTab, setCategoryTab] = useState('All');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const ITEMS_PER_PAGE = 8;

  useEffect(() => {
    let ignore = false;
    const loadProducts = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await listAdminProducts();
        if (!ignore) setItems(data);
      } catch (fetchError) {
        if (!ignore) setError(fetchError.message || t('productsLoadFailed'));
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      ignore = true;
    };
  }, [t]);

  const handleDelete = async (product) => {
    const confirmed = window.confirm(t('confirmDeleteProduct', productName(product)));
    if (!confirmed) return;

    setDeletingId(product.id);
    try {
      const result = await deleteAdminProduct(product.id);
      // Remove product immediately from state so it disappears from the table
      setItems((prev) => prev.filter((item) => item.id !== product.id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
      if (result.deactivated) {
        window.alert(isArabic 
          ? 'المنتج مرتبط بسجلات مبيعات أو طلبات سابقة. تم إلغاء تنشيطه وأرشفته بأمان حفاظاً على السجلات المالية.' 
          : result.message
        );
      }
    } catch (deleteError) {
      window.alert(deleteError.message || t('deleteProductFailed'));
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return items.filter((product) => {
      const matchSearch =
        !q ||
        product.nameEn.toLowerCase().includes(q) ||
        product.nameAr.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q);
      const matchCat = categoryTab === 'All' || product.category === categoryTab;
      return matchSearch && matchCat;
    });
  }, [categoryTab, items, search]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const currentPage = totalPages > 0 ? Math.min(Math.max(1, page), totalPages) : 1;
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  const paginationItems = useMemo(
    () => getPaginationItems(currentPage, totalPages, 3),
    [currentPage, totalPages]
  );

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allIds = filtered.map((p) => p.id);
      setSelectedIds(new Set(allIds));
    } else {
      setSelectedIds(new Set());
    }
  };

  const handleSelectOne = (id, checked) => {
    const newSelected = new Set(selectedIds);
    if (checked) newSelected.add(id);
    else newSelected.delete(id);
    setSelectedIds(newSelected);
  };

  const handleBulkDeactivate = async () => {
    if (selectedIds.size === 0) return;
    const confirmed = window.confirm(`${t('deactivateSelected')} (${selectedIds.size})?`);
    if (!confirmed) return;

    setIsBulkDeleting(true);
    try {
      await bulkDeactivateProducts(Array.from(selectedIds));
      setItems((prev) => prev.filter((item) => !selectedIds.has(item.id)));
      setSelectedIds(new Set());
      window.alert(t('productsDeactivated'));
    } catch (err) {
      window.alert(err.message || t('deleteProductFailed'));
    } finally {
      setIsBulkDeleting(false);
    }
  };

  const allFilteredSelected = filtered.length > 0 && filtered.every((p) => selectedIds.has(p.id));
  const someFilteredSelected = filtered.length > 0 && filtered.some((p) => selectedIds.has(p.id)) && !allFilteredSelected;

  return (
    <div className="admin-page animate-fadeIn">
      <div className="admin-page-toolbar">
        <div className="input-group" style={{ maxWidth: 320 }}>
          <span className="input-icon" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
          </span>
          <input
            className="input"
            type="search"
            placeholder={t('searchByNameSku')}
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            aria-label={t('searchProducts')}
          />
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-outline btn-sm" onClick={() => navigate('admin-catalog')}>
            {t('manageCategoriesBrands')}
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('admin-product-form')}>
            + {t('addProduct')}
          </button>
        </div>
      </div>

      {error ? (
        <p style={{ color: 'var(--danger)', marginBottom: '0.75rem', fontSize: '0.875rem' }}>{error}</p>
      ) : null}

      <div className="admin-tabs" role="tablist" aria-label={t('category')}>
        {categories.map((category) => (
          <button
            key={category}
            role="tab"
            aria-selected={categoryTab === category}
            className={`admin-tab ${categoryTab === category ? 'active' : ''}`}
            onClick={() => {
              setCategoryTab(category);
              setPage(1);
            }}
          >
            {category === 'All' ? t('allCategories') : translateCategory(category)}
          </button>
        ))}
      </div>

      {selectedIds.size > 0 && (
        <div className="bulk-actions-toolbar" style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: 'var(--surface-hover)', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <strong>{t('selectedCount', selectedIds.size)}</strong>
            <button className="btn btn-ghost btn-sm" onClick={() => setSelectedIds(new Set())} style={{ marginLeft: '1rem' }}>
              {t('clearSelection')}
            </button>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-outline btn-sm" onClick={() => setShowPrintModal(true)}>
              {t('printBarcodes')}
            </button>
            <button className="btn btn-danger btn-sm" onClick={handleBulkDeactivate} disabled={isBulkDeleting}>
              {t('deactivateSelected')}
            </button>
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: '1rem' }}>
        <div className="table-wrapper" style={{ border: 'none' }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>
                  <input 
                    type="checkbox" 
                    checked={allFilteredSelected} 
                    ref={(input) => { if (input) input.indeterminate = someFilteredSelected; }}
                    onChange={handleSelectAll} 
                    aria-label={t('selectAll')} 
                  />
                </th>
                <th>{t('image')}</th>
                <th>{t('productName')}</th>
                <th>{t('sku')}</th>
                <th>{t('category')}</th>
                <th>{t('priceSar')}</th>
                <th>{t('stock')}</th>
                <th>{t('status')}</th>
                <th>{t('actions')}</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', color: 'var(--muted)', padding: '2.5rem' }}>
                    {t('loadingProducts')}
                  </td>
                </tr>
              ) : paginated.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', color: 'var(--muted)', padding: '2.5rem' }}>
                    {t('noProductsFound')}
                  </td>
                </tr>
              ) : (
                paginated.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <input 
                        type="checkbox" 
                        checked={selectedIds.has(product.id)} 
                        onChange={(e) => handleSelectOne(product.id, e.target.checked)} 
                        aria-label={t('selected')} 
                      />
                    </td>
                    <td>
                      <div className="admin-product-thumb">
                        <img src={product.image} alt={productName(product)} />
                      </div>
                    </td>
                    <td>
                      <p style={{ fontWeight: 600 }}>{productName(product)}</p>
                      <p className="arabic-text" lang="ar" dir="rtl" style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>{productAltName(product)}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--muted-light)' }}>{product.brand}</p>
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                        {product.isDeliveryAvailable ? (
                          <span className="badge badge-info" style={{ fontSize: '0.7rem' }}>
                            🚚 {product.deliveryClass ? product.deliveryClass.toUpperCase() : 'MEDIUM'}
                          </span>
                        ) : (
                          <span className="badge badge-warning" style={{ fontSize: '0.7rem' }}>
                            🏪 {isArabic ? 'استلام فقط' : 'Pickup Only'}
                          </span>
                        )}
                        {product.active === false ? (
                          <span className="badge badge-muted" style={{ fontSize: '0.7rem' }}>
                            {t('unavailable')}
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td><span className="sku-text">{product.sku}</span></td>
                    <td><span className="badge badge-muted">{translateCategory(product.category)}</span></td>
                    <td><strong>{formatCurrency(product.price)}</strong></td>
                    <td>{product.stock}</td>
                    <td><StockBadge status={product.stockStatus} /></td>
                    <td>
                      <div className="action-btns">
                        <button
                          className="btn btn-outline btn-sm"
                          aria-label={`${t('edit')} ${productName(product)}`}
                          onClick={() => navigate('admin-product-form', { product })}
                        >
                          {t('edit')}
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          aria-label={`${t('delete')} ${productName(product)}`}
                          onClick={() => handleDelete(product)}
                          disabled={deletingId === product.id}
                        >
                          {deletingId === product.id ? (t('processing') || '...') : t('delete')}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <nav className="pagination" aria-label={t('productsPagination')}>
          <button
            type="button"
            className="page-btn page-btn-nav"
            onClick={() => setPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            aria-label={t('previousPage')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={isArabic ? { transform: 'rotate(180deg)' } : undefined}>
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          {paginationItems.map((item) =>
            typeof item === 'number' ? (
              <button
                key={item}
                type="button"
                className={`page-btn ${currentPage === item ? 'active' : ''}`}
                onClick={() => setPage(item)}
                aria-label={t('pageNumber', item)}
                aria-current={currentPage === item ? 'page' : undefined}
              >
                {item}
              </button>
            ) : (
              <span key={item} className="page-ellipsis" aria-hidden="true">
                …
              </span>
            )
          )}
          <button
            type="button"
            className="page-btn page-btn-nav"
            onClick={() => setPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            aria-label={t('nextPage')}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={isArabic ? { transform: 'rotate(180deg)' } : undefined}>
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </nav>
      )}

      {showPrintModal && (
        <PrintBarcodesModal 
          selectedProducts={items.filter(p => selectedIds.has(p.id))} 
          onClose={() => setShowPrintModal(false)} 
        />
      )}
    </div>
  );
}

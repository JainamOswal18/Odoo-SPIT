import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Package, Filter, X, Eye, Check, MapPin } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { productsAPI, stockAPI } from '../services/api';
import './Products.css';

interface Product {
  id: number;
  name: string;
  sku: string;
  category: string | null;
  unit_of_measure: string;
  per_unit_cost: number;
  reorder_level: number;
  created_at: string;
  total_on_hand?: number;
  total_available?: number;
}

interface ProductStock {
  id: number;
  product_id: number;
  location_id: number;
  location_name: string;
  warehouse_name: string;
  quantity_on_hand: number;
  quantity_available: number;
}

interface ProductFormData {
  name: string;
  sku: string;
  category: string;
  unit_of_measure: string;
  per_unit_cost: string;
  reorder_level: string;
}

const initialFormData: ProductFormData = {
  name: '',
  sku: '',
  category: '',
  unit_of_measure: 'Units',
  per_unit_cost: '0',
  reorder_level: '10',
};

export const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(initialFormData);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Stock modal state
  const [showStockModal, setShowStockModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productStock, setProductStock] = useState<ProductStock[]>([]);
  const [loadingStock, setLoadingStock] = useState(false);
  const [editingStockId, setEditingStockId] = useState<number | null>(null);
  const [editStockQty, setEditStockQty] = useState<number>(0);
  const [updatingStock, setUpdatingStock] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await productsAPI.getAll(1, 100, searchQuery, selectedCategory);
      const productList = response.data.products;

      // Fetch stock totals for each product
      const stockResponse = await stockAPI.getAll();
      const stockData = stockResponse.data || [];

      // Calculate totals per product
      const stockTotals: { [key: number]: { on_hand: number; available: number } } = {};
      stockData.forEach((s: any) => {
        if (!stockTotals[s.product_id]) {
          stockTotals[s.product_id] = { on_hand: 0, available: 0 };
        }
        stockTotals[s.product_id].on_hand += s.quantity_on_hand || 0;
        stockTotals[s.product_id].available += s.quantity_available || 0;
      });

      // Merge stock totals into products
      const productsWithStock = productList.map((p: Product) => ({
        ...p,
        total_on_hand: stockTotals[p.id]?.on_hand || 0,
        total_available: stockTotals[p.id]?.available || 0,
      }));

      setProducts(productsWithStock);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await productsAPI.getCategories();
      setCategories(response.data);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [searchQuery, selectedCategory]);

  const handleOpenModal = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        name: product.name,
        sku: product.sku,
        category: product.category || '',
        unit_of_measure: product.unit_of_measure,
        per_unit_cost: String(product.per_unit_cost),
        reorder_level: String(product.reorder_level),
      });
    } else {
      setEditingProduct(null);
      setFormData(initialFormData);
    }
    setFormError('');
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setFormData(initialFormData);
    setFormError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.name.trim() || !formData.sku.trim()) {
      setFormError('Name and SKU are required');
      return;
    }

    setSubmitting(true);
    try {
      if (editingProduct) {
        await productsAPI.update(editingProduct.id, {
          name: formData.name,
          category: formData.category || undefined,
          unit_of_measure: formData.unit_of_measure,
          per_unit_cost: parseFloat(formData.per_unit_cost) || 0,
          reorder_level: parseInt(formData.reorder_level) || 10,
        });
      } else {
        await productsAPI.create({
          name: formData.name,
          sku: formData.sku,
          category: formData.category || undefined,
          unit_of_measure: formData.unit_of_measure,
          per_unit_cost: parseFloat(formData.per_unit_cost) || 0,
          reorder_level: parseInt(formData.reorder_level) || 10,
        });
      }
      handleCloseModal();
      fetchProducts();
      fetchCategories();
    } catch (error: any) {
      setFormError(error.message || 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;

    try {
      await productsAPI.delete(id);
      fetchProducts();
    } catch (error: any) {
      alert(error.message || 'Failed to delete product');
    }
  };

  // Stock modal handlers
  const handleViewStock = async (product: Product) => {
    setSelectedProduct(product);
    setShowStockModal(true);
    setLoadingStock(true);
    try {
      const response = await productsAPI.getStock(product.id);
      setProductStock(response.data || []);
    } catch (error) {
      console.error('Failed to fetch stock:', error);
      setProductStock([]);
    } finally {
      setLoadingStock(false);
    }
  };

  const handleCloseStockModal = () => {
    setShowStockModal(false);
    setSelectedProduct(null);
    setProductStock([]);
    setEditingStockId(null);
  };

  const handleEditStock = (stock: ProductStock) => {
    setEditingStockId(stock.id);
    setEditStockQty(stock.quantity_on_hand);
  };

  const handleCancelEditStock = () => {
    setEditingStockId(null);
    setEditStockQty(0);
  };

  const handleSaveStock = async (stockId: number) => {
    setUpdatingStock(true);
    try {
      await stockAPI.update(stockId, editStockQty);
      // Refresh stock data
      if (selectedProduct) {
        const response = await productsAPI.getStock(selectedProduct.id);
        setProductStock(response.data || []);
      }
      setEditingStockId(null);
      fetchProducts(); // Refresh main list
    } catch (error) {
      console.error('Failed to update stock:', error);
      alert('Failed to update stock');
    } finally {
      setUpdatingStock(false);
    }
  };

  const getStockStatus = (onHand: number, reorderLevel: number) => {
    if (onHand === 0) return { variant: 'error' as const, label: 'Out of Stock' };
    if (onHand <= reorderLevel) return { variant: 'warning' as const, label: 'Low Stock' };
    return { variant: 'success' as const, label: 'In Stock' };
  };

  return (
    <div className="products-page">
      <div className="page-header">
        <div className="header-left">
          <h1>Products</h1>
          <Badge variant="neutral">{products.length} items</Badge>
        </div>
        <Button onClick={() => handleOpenModal()}>
          <Plus size={18} />
          Add Product
        </Button>
      </div>

      <Card className="products-filters">
        <div className="filters-row">
          <div className="search-box">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <Filter size={18} />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      <Card className="products-table-card">
        {loading ? (
          <div className="loading-container">
            <Spinner size="large" />
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <Package size={48} />
            <h3>No products found</h3>
            <p>Create your first product to get started</p>
            <Button onClick={() => handleOpenModal()}>
              <Plus size={18} />
              Add Product
            </Button>
          </div>
        ) : (
          <table className="products-table">
            <thead>
              <tr>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Cost</th>
                <th>On Hand</th>
                <th>Free to Use</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const stockStatus = getStockStatus(product.total_on_hand || 0, product.reorder_level);
                return (
                  <tr key={product.id} onClick={() => handleViewStock(product)} className="clickable-row">
                    <td className="product-name">
                      <Package size={16} />
                      {product.name}
                    </td>
                    <td><code>{product.sku}</code></td>
                    <td>
                      {product.category ? (
                        <Badge variant="info">{product.category}</Badge>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                    <td>${product.per_unit_cost.toFixed(2)}</td>
                    <td className="stock-qty">
                      <Badge variant={stockStatus.variant}>{product.total_on_hand || 0}</Badge>
                    </td>
                    <td className="stock-qty">
                      <Badge variant="neutral">{product.total_available || 0}</Badge>
                    </td>
                    <td>
                      <Badge variant={stockStatus.variant}>{stockStatus.label}</Badge>
                    </td>
                    <td className="actions" onClick={(e) => e.stopPropagation()}>
                      <button className="action-btn view" onClick={() => handleViewStock(product)} title="View Stock">
                        <Eye size={16} />
                      </button>
                      <button className="action-btn edit" onClick={() => handleOpenModal(product)} title="Edit">
                        <Edit2 size={16} />
                      </button>
                      <button className="action-btn delete" onClick={() => handleDelete(product.id)} title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>

      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingProduct ? 'Edit Product' : 'Add Product'}</h2>
              <button className="close-btn" onClick={handleCloseModal}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}
                <div className="form-group">
                  <label>Product Name *</label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter product name"
                  />
                </div>
                <div className="form-group">
                  <label>SKU *</label>
                  <Input
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="Enter SKU code"
                    disabled={!!editingProduct}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Category</label>
                    <Input
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      placeholder="e.g., Electronics"
                    />
                  </div>
                  <div className="form-group">
                    <label>Unit of Measure</label>
                    <Input
                      value={formData.unit_of_measure}
                      onChange={(e) => setFormData({ ...formData, unit_of_measure: e.target.value })}
                      placeholder="e.g., Units, Kg"
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Cost per Unit ($)</label>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.per_unit_cost}
                      onChange={(e) => setFormData({ ...formData, per_unit_cost: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Reorder Level</label>
                    <Input
                      type="number"
                      min="0"
                      value={formData.reorder_level}
                      onChange={(e) => setFormData({ ...formData, reorder_level: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <Button type="button" variant="secondary" onClick={handleCloseModal}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? <Spinner size="small" /> : (editingProduct ? 'Update' : 'Create')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Detail Modal */}
      {showStockModal && selectedProduct && (
        <div className="modal-overlay" onClick={handleCloseStockModal}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>Stock by Location</h2>
                <p className="modal-subtitle">{selectedProduct.name} ({selectedProduct.sku})</p>
              </div>
              <button className="close-btn" onClick={handleCloseStockModal}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              {loadingStock ? (
                <div className="loading-container"><Spinner size="medium" /></div>
              ) : productStock.length === 0 ? (
                <div className="empty-state small">
                  <MapPin size={32} />
                  <h4>No stock found</h4>
                  <p>This product has no stock in any location. Create a receipt to add stock.</p>
                </div>
              ) : (
                <table className="stock-detail-table">
                  <thead>
                    <tr>
                      <th>Location</th>
                      <th>Warehouse</th>
                      <th>On Hand</th>
                      <th>Available</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productStock.map((stock) => (
                      <tr key={stock.id}>
                        <td className="location-name">
                          <MapPin size={14} />
                          {stock.location_name}
                        </td>
                        <td>{stock.warehouse_name}</td>
                        <td>
                          {editingStockId === stock.id ? (
                            <input
                              type="number"
                              className="stock-edit-input"
                              value={editStockQty}
                              onChange={(e) => setEditStockQty(parseInt(e.target.value) || 0)}
                              min="0"
                              autoFocus
                            />
                          ) : (
                            <Badge variant={stock.quantity_on_hand <= (selectedProduct.reorder_level || 0) ? 'warning' : 'success'}>
                              {stock.quantity_on_hand}
                            </Badge>
                          )}
                        </td>
                        <td>
                          <Badge variant="neutral">{stock.quantity_available}</Badge>
                        </td>
                        <td className="actions">
                          {editingStockId === stock.id ? (
                            <>
                              <button className="action-btn success" onClick={() => handleSaveStock(stock.id)} disabled={updatingStock} title="Save">
                                {updatingStock ? <Spinner size="small" /> : <Check size={14} />}
                              </button>
                              <button className="action-btn" onClick={handleCancelEditStock} disabled={updatingStock} title="Cancel">
                                <X size={14} />
                              </button>
                            </>
                          ) : (
                            <button className="action-btn edit" onClick={() => handleEditStock(stock)} title="Update Stock">
                              <Edit2 size={14} />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="totals-row">
                      <td colSpan={2}><strong>Total</strong></td>
                      <td><Badge variant="primary">{productStock.reduce((sum, s) => sum + s.quantity_on_hand, 0)}</Badge></td>
                      <td><Badge variant="neutral">{productStock.reduce((sum, s) => sum + s.quantity_available, 0)}</Badge></td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              )}
            </div>
            <div className="modal-footer">
              <Button variant="secondary" onClick={handleCloseStockModal}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

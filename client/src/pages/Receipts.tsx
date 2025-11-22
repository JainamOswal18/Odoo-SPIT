import React, { useState, useEffect } from 'react';
import { Plus, Search, Eye, Check, X, TruckIcon, LayoutGrid, List, Lock } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { operationsAPI, warehousesAPI, productsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { hasPermission } from '../utils/permissions';
import './Operations.css';

interface Operation {
  id: number;
  reference: string;
  type: string;
  status: string;
  contact: string | null;
  responsible: string | null;
  schedule_date: string | null;
  from_location_id: number | null;
  to_location_id: number | null;
  from_location_name: string | null;
  to_location_name: string | null;
  created_at: string;
  products?: OperationProduct[];
}

interface OperationProduct {
  product_id: number;
  product_name: string;
  sku: string;
  quantity: number;
}

interface Location {
  id: number;
  name: string;
  warehouse_id: number;
  warehouse_name: string;
}

interface Product {
  id: number;
  name: string;
  sku: string;
}

const statusOptions = ['all', 'draft', 'waiting', 'ready', 'done', 'canceled'];

export const Receipts: React.FC = () => {
  const { user } = useAuth();
  const canValidate = hasPermission(user?.role, 'canValidateOperations');
  const canCancel = hasPermission(user?.role, 'canCancelOperations');

  const [operations, setOperations] = useState<Operation[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'list' | 'card'>('list');
  const [showModal, setShowModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedOperation, setSelectedOperation] = useState<Operation | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState({
    to_location_id: '',
    contact: '',
    responsible: '',
    schedule_date: '',
  });
  const [selectedProducts, setSelectedProducts] = useState<{ product_id: number; quantity: number; name: string; sku: string }[]>([]);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchOperations = async () => {
    try {
      setLoading(true);
      const status = statusFilter === 'all' ? undefined : statusFilter;
      const response = await operationsAPI.getAll('receipt', status, searchQuery);
      setOperations(response.data);
    } catch (error) {
      console.error('Failed to fetch receipts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLocations = async () => {
    try {
      const response = await warehousesAPI.getAll();
      const allLocations: Location[] = [];
      for (const warehouse of response.data) {
        const locResponse = await warehousesAPI.getLocations(warehouse.id);
        locResponse.data.forEach((loc: any) => {
          allLocations.push({
            ...loc,
            warehouse_name: warehouse.name,
          });
        });
      }
      setLocations(allLocations);
    } catch (error) {
      console.error('Failed to fetch locations:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await productsAPI.getAll(1, 100);
      setProducts(response.data.products);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  };

  useEffect(() => {
    fetchOperations();
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    fetchLocations();
    fetchProducts();
  }, []);

  const handleOpenModal = () => {
    setFormData({
      to_location_id: locations.length > 0 ? String(locations[0].id) : '',
      contact: '',
      responsible: '',
      schedule_date: new Date().toISOString().split('T')[0],
    });
    setSelectedProducts([]);
    setFormError('');
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setFormError('');
  };

  const handleViewDetail = async (operation: Operation) => {
    try {
      const response = await operationsAPI.getById(operation.id);
      setSelectedOperation(response.data);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Failed to fetch operation details:', error);
    }
  };

  const handleCloseDetailModal = () => {
    setShowDetailModal(false);
    setSelectedOperation(null);
  };

  const handleAddProduct = (productId: number) => {
    const product = products.find(p => p.id === productId);
    if (product && !selectedProducts.find(p => p.product_id === productId)) {
      setSelectedProducts([
        ...selectedProducts,
        { product_id: productId, quantity: 1, name: product.name, sku: product.sku }
      ]);
    }
  };

  const handleRemoveProduct = (productId: number) => {
    setSelectedProducts(selectedProducts.filter(p => p.product_id !== productId));
  };

  const handleProductQuantityChange = (productId: number, quantity: number) => {
    setSelectedProducts(selectedProducts.map(p =>
      p.product_id === productId ? { ...p, quantity } : p
    ));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (selectedProducts.length === 0) {
      setFormError('Please add at least one product');
      return;
    }

    if (!formData.to_location_id) {
      setFormError('Please select a destination location');
      return;
    }

    setSubmitting(true);
    try {
      await operationsAPI.create({
        type: 'receipt',
        products: selectedProducts.map(p => ({ product_id: p.product_id, quantity: p.quantity })),
        to_location_id: parseInt(formData.to_location_id),
        contact: formData.contact || undefined,
        responsible: formData.responsible || undefined,
        schedule_date: formData.schedule_date || undefined,
      });
      handleCloseModal();
      fetchOperations();
    } catch (error: any) {
      setFormError(error.message || 'Failed to create receipt');
    } finally {
      setSubmitting(false);
    }
  };

  const handleValidate = async (id: number) => {
    try {
      await operationsAPI.validate(id);
      fetchOperations();
      handleCloseDetailModal();
    } catch (error: any) {
      alert(error.message || 'Failed to validate operation');
    }
  };

  const handleCancel = async (id: number) => {
    if (!window.confirm('Are you sure you want to cancel this receipt?')) return;
    try {
      await operationsAPI.cancel(id);
      fetchOperations();
      handleCloseDetailModal();
    } catch (error: any) {
      alert(error.message || 'Failed to cancel operation');
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'done': return 'success';
      case 'ready': return 'info';
      case 'waiting': return 'warning';
      case 'canceled': return 'error';
      default: return 'neutral';
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="operations-page">
      <div className="page-header">
        <div className="header-left">
          <TruckIcon size={24} />
          <h1>Receipts</h1>
          <Badge variant="neutral">{operations.length} items</Badge>
        </div>
        <Button onClick={handleOpenModal}>
          <Plus size={18} />
          New Receipt
        </Button>
      </div>

      <Card className="operations-filters">
        <div className="filters-row">
          <div className="search-box">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Search receipts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="status-filters">
            {statusOptions.map((status) => (
              <button
                key={status}
                className={`status-btn ${statusFilter === status ? 'active' : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
          <div className="view-toggle">
            <button
              className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="List View"
            >
              <List size={18} />
            </button>
            <button
              className={`view-btn ${viewMode === 'card' ? 'active' : ''}`}
              onClick={() => setViewMode('card')}
              title="Card View"
            >
              <LayoutGrid size={18} />
            </button>
          </div>
        </div>
      </Card>

      {loading ? (
        <Card className="operations-table-card">
          <div className="loading-container">
            <Spinner size="large" />
          </div>
        </Card>
      ) : operations.length === 0 ? (
        <Card className="operations-table-card">
          <div className="empty-state">
            <TruckIcon size={48} />
            <h3>No receipts found</h3>
            <p>Create your first receipt to start receiving inventory</p>
            <Button onClick={handleOpenModal}>
              <Plus size={18} />
              New Receipt
            </Button>
          </div>
        </Card>
      ) : viewMode === 'list' ? (
        <Card className="operations-table-card">
          <table className="operations-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Contact</th>
                <th>Destination</th>
                <th>Scheduled Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {operations.map((op) => (
                <tr key={op.id} onClick={() => handleViewDetail(op)}>
                  <td className="reference">{op.reference}</td>
                  <td className="contact">{op.contact || <span className="text-muted">-</span>}</td>
                  <td>{op.to_location_name || <span className="text-muted">-</span>}</td>
                  <td className="date">{formatDate(op.schedule_date)}</td>
                  <td>
                    <Badge variant={getStatusBadgeVariant(op.status)} className={`status-badge ${op.status}`}>
                      {op.status}
                    </Badge>
                  </td>
                  <td className="actions" onClick={(e) => e.stopPropagation()}>
                    <button className="action-btn" onClick={() => handleViewDetail(op)} title="View">
                      <Eye size={16} />
                    </button>
                    {(op.status === 'draft' || op.status === 'waiting' || op.status === 'ready') && canValidate && (
                      <button className="action-btn success" onClick={() => handleValidate(op.id)} title="Validate">
                        <Check size={16} />
                      </button>
                    )}
                    {op.status !== 'done' && op.status !== 'canceled' && canCancel && (
                      <button className="action-btn danger" onClick={() => handleCancel(op.id)} title="Cancel">
                        <X size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      ) : (
        <div className="operations-card-view">
          {['draft', 'waiting', 'ready', 'done', 'canceled'].map((status) => {
            const statusOps = operations.filter(op => op.status === status);
            if (statusOps.length === 0) return null;
            return (
              <div key={status} className="status-column">
                <div className="status-column-header">
                  <Badge variant={getStatusBadgeVariant(status)} className={`status-badge ${status}`}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </Badge>
                  <span className="status-count">{statusOps.length}</span>
                </div>
                <div className="status-column-cards">
                  {statusOps.map((op) => (
                    <Card key={op.id} className="operation-card" onClick={() => handleViewDetail(op)}>
                      <div className="operation-card-header">
                        <span className="operation-ref">{op.reference}</span>
                        <TruckIcon size={16} />
                      </div>
                      <div className="operation-card-body">
                        <div className="operation-card-row">
                          <span className="label">Contact:</span>
                          <span className="value">{op.contact || '-'}</span>
                        </div>
                        <div className="operation-card-row">
                          <span className="label">Destination:</span>
                          <span className="value">{op.to_location_name || '-'}</span>
                        </div>
                        <div className="operation-card-row">
                          <span className="label">Date:</span>
                          <span className="value">{formatDate(op.schedule_date)}</span>
                        </div>
                      </div>
                      <div className="operation-card-actions" onClick={(e) => e.stopPropagation()}>
                        <button className="action-btn" onClick={() => handleViewDetail(op)} title="View">
                          <Eye size={14} />
                        </button>
                        {(op.status === 'draft' || op.status === 'waiting' || op.status === 'ready') && canValidate && (
                          <button className="action-btn success" onClick={() => handleValidate(op.id)} title="Validate">
                            <Check size={14} />
                          </button>
                        )}
                        {op.status !== 'done' && op.status !== 'canceled' && canCancel && (
                          <button className="action-btn danger" onClick={() => handleCancel(op.id)} title="Cancel">
                            <X size={14} />
                          </button>
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Receipt Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>New Receipt</h2>
              <button className="close-btn" onClick={handleCloseModal}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}

                <div className="form-row">
                  <div className="form-group">
                    <label>Supplier/Contact</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.contact}
                      onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                      placeholder="Enter supplier name"
                    />
                  </div>
                  <div className="form-group">
                    <label>Responsible</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formData.responsible}
                      onChange={(e) => setFormData({ ...formData, responsible: e.target.value })}
                      placeholder="Person responsible"
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Destination Location *</label>
                    <select
                      className="form-control"
                      value={formData.to_location_id}
                      onChange={(e) => setFormData({ ...formData, to_location_id: e.target.value })}
                    >
                      <option value="">Select location</option>
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.warehouse_name} - {loc.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Scheduled Date</label>
                    <input
                      type="date"
                      className="form-control"
                      value={formData.schedule_date}
                      onChange={(e) => setFormData({ ...formData, schedule_date: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Products *</label>
                  <div className="product-selector">
                    <div className="add-product-row">
                      <select
                        className="form-control"
                        onChange={(e) => {
                          if (e.target.value) {
                            handleAddProduct(parseInt(e.target.value));
                            e.target.value = '';
                          }
                        }}
                      >
                        <option value="">Add a product...</option>
                        {products
                          .filter(p => !selectedProducts.find(sp => sp.product_id === p.id))
                          .map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.name} ({product.sku})
                            </option>
                          ))}
                      </select>
                    </div>

                    {selectedProducts.length > 0 && (
                      <div className="selected-products">
                        {selectedProducts.map((product) => (
                          <div key={product.product_id} className="selected-product-item">
                            <div className="product-info">
                              <span className="product-name">{product.name}</span>
                              <span className="product-sku">{product.sku}</span>
                            </div>
                            <input
                              type="number"
                              min="1"
                              value={product.quantity}
                              onChange={(e) => handleProductQuantityChange(product.product_id, parseInt(e.target.value) || 1)}
                            />
                            <button
                              type="button"
                              className="remove-btn"
                              onClick={() => handleRemoveProduct(product.product_id)}
                            >
                              <X size={16} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <Button type="button" variant="secondary" onClick={handleCloseModal}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? <Spinner size="small" /> : 'Create Receipt'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedOperation && (
        <div className="modal-overlay" onClick={handleCloseDetailModal}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedOperation.reference}</h2>
              <button className="close-btn" onClick={handleCloseDetailModal}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body operation-detail">
              <div className="detail-section">
                <h4>General Information</h4>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="label">Reference</span>
                    <span className="value">{selectedOperation.reference}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Status</span>
                    <Badge variant={getStatusBadgeVariant(selectedOperation.status)}>
                      {selectedOperation.status}
                    </Badge>
                  </div>
                  <div className="detail-item">
                    <span className="label">Contact</span>
                    <span className="value">{selectedOperation.contact || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Responsible</span>
                    <span className="value">{selectedOperation.responsible || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Destination</span>
                    <span className="value">{selectedOperation.to_location_name || '-'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Scheduled Date</span>
                    <span className="value">{formatDate(selectedOperation.schedule_date)}</span>
                  </div>
                </div>
              </div>

              <div className="detail-section">
                <h4>Products</h4>
                <div className="products-list">
                  <div className="products-list-header">
                    <span>Product</span>
                    <span>SKU</span>
                    <span>Quantity</span>
                  </div>
                  {selectedOperation.products?.map((product, index) => (
                    <div key={index} className="products-list-item">
                      <span>{product.product_name}</span>
                      <span>{product.sku}</span>
                      <span>{product.quantity}</span>
                    </div>
                  ))}
                </div>
              </div>

              {(selectedOperation.status === 'draft' || selectedOperation.status === 'waiting' || selectedOperation.status === 'ready') && (
                <div className="action-buttons">
                  {canValidate ? (
                    <Button onClick={() => handleValidate(selectedOperation.id)}>
                      <Check size={18} />
                      Validate Receipt
                    </Button>
                  ) : (
                    <Button disabled className="disabled-action">
                      <Lock size={16} />
                      Validate (Manager Only)
                    </Button>
                  )}
                  {canCancel ? (
                    <Button variant="danger" onClick={() => handleCancel(selectedOperation.id)}>
                      <X size={18} />
                      Cancel
                    </Button>
                  ) : (
                    <Button variant="secondary" disabled className="disabled-action">
                      <Lock size={16} />
                      Cancel (Manager Only)
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

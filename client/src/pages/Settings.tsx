import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Warehouse, MapPin, X, ChevronDown, ChevronRight, Settings as SettingsIcon } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { Input } from '../components/ui/Input';
import { warehousesAPI } from '../services/api';
import './Settings.css';

interface WarehouseData {
  id: number;
  name: string;
  short_code: string;
  address: string | null;
  created_at: string;
}

interface LocationData {
  id: number;
  name: string;
  warehouse_id: number;
}

export const Settings: React.FC = () => {
  const [warehouses, setWarehouses] = useState<WarehouseData[]>([]);
  const [warehouseLocations, setWarehouseLocations] = useState<{ [key: number]: LocationData[] }>({});
  const [expandedWarehouses, setExpandedWarehouses] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [showWarehouseModal, setShowWarehouseModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<WarehouseData | null>(null);
  const [selectedWarehouseId, setSelectedWarehouseId] = useState<number | null>(null);
  const [warehouseForm, setWarehouseForm] = useState({ name: '', short_code: '', address: '' });
  const [locationForm, setLocationForm] = useState({ name: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchWarehouses = async () => {
    try {
      setLoading(true);
      const response = await warehousesAPI.getAll();
      setWarehouses(response.data);
    } catch (error) {
      console.error('Failed to fetch warehouses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLocations = async (warehouseId: number) => {
    try {
      const response = await warehousesAPI.getLocations(warehouseId);
      setWarehouseLocations(prev => ({ ...prev, [warehouseId]: response.data }));
    } catch (error) {
      console.error('Failed to fetch locations:', error);
    }
  };

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const toggleWarehouseExpand = async (warehouseId: number) => {
    const newExpanded = new Set(expandedWarehouses);
    if (newExpanded.has(warehouseId)) {
      newExpanded.delete(warehouseId);
    } else {
      newExpanded.add(warehouseId);
      if (!warehouseLocations[warehouseId]) {
        await fetchLocations(warehouseId);
      }
    }
    setExpandedWarehouses(newExpanded);
  };

  const handleOpenWarehouseModal = (warehouse?: WarehouseData) => {
    if (warehouse) {
      setEditingWarehouse(warehouse);
      setWarehouseForm({
        name: warehouse.name,
        short_code: warehouse.short_code,
        address: warehouse.address || '',
      });
    } else {
      setEditingWarehouse(null);
      setWarehouseForm({ name: '', short_code: '', address: '' });
    }
    setFormError('');
    setShowWarehouseModal(true);
  };

  const handleCloseWarehouseModal = () => {
    setShowWarehouseModal(false);
    setEditingWarehouse(null);
    setWarehouseForm({ name: '', short_code: '', address: '' });
    setFormError('');
  };

  const handleOpenLocationModal = (warehouseId: number) => {
    setSelectedWarehouseId(warehouseId);
    setLocationForm({ name: '' });
    setFormError('');
    setShowLocationModal(true);
  };

  const handleCloseLocationModal = () => {
    setShowLocationModal(false);
    setSelectedWarehouseId(null);
    setLocationForm({ name: '' });
    setFormError('');
  };

  const handleSubmitWarehouse = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!warehouseForm.name.trim() || !warehouseForm.short_code.trim()) {
      setFormError('Name and code are required');
      return;
    }

    setSubmitting(true);
    try {
      if (editingWarehouse) {
        await warehousesAPI.update(editingWarehouse.id, {
          name: warehouseForm.name,
          address: warehouseForm.address || undefined,
        });
      } else {
        await warehousesAPI.create({
          name: warehouseForm.name,
          short_code: warehouseForm.short_code.toUpperCase(),
          address: warehouseForm.address || undefined,
        });
      }
      handleCloseWarehouseModal();
      fetchWarehouses();
    } catch (error: any) {
      setFormError(error.message || 'Failed to save warehouse');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!locationForm.name.trim()) {
      setFormError('Location name is required');
      return;
    }

    if (!selectedWarehouseId) return;

    setSubmitting(true);
    try {
      await warehousesAPI.createLocation(selectedWarehouseId, locationForm.name);
      handleCloseLocationModal();
      fetchLocations(selectedWarehouseId);
    } catch (error: any) {
      setFormError(error.message || 'Failed to create location');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="settings-page">
      <div className="page-header">
        <div className="header-left">
          <SettingsIcon size={24} />
          <h1>Settings</h1>
        </div>
      </div>

      <div className="settings-section">
        <div className="section-header">
          <div className="section-title">
            <Warehouse size={20} />
            <h2>Warehouses</h2>
            <Badge variant="neutral">{warehouses.length}</Badge>
          </div>
          <Button onClick={() => handleOpenWarehouseModal()}>
            <Plus size={18} />
            Add Warehouse
          </Button>
        </div>

        <Card className="warehouses-card">
          {loading ? (
            <div className="loading-container">
              <Spinner size="large" />
            </div>
          ) : warehouses.length === 0 ? (
            <div className="empty-state">
              <Warehouse size={48} />
              <h3>No warehouses configured</h3>
              <p>Add your first warehouse to start managing inventory locations</p>
              <Button onClick={() => handleOpenWarehouseModal()}>
                <Plus size={18} />
                Add Warehouse
              </Button>
            </div>
          ) : (
            <div className="warehouses-list">
              {warehouses.map((warehouse) => (
                <div key={warehouse.id} className="warehouse-item">
                  <div
                    className="warehouse-header"
                    onClick={() => toggleWarehouseExpand(warehouse.id)}
                  >
                    <div className="warehouse-toggle">
                      {expandedWarehouses.has(warehouse.id) ? (
                        <ChevronDown size={18} />
                      ) : (
                        <ChevronRight size={18} />
                      )}
                    </div>
                    <div className="warehouse-info">
                      <div className="warehouse-name">
                        <Warehouse size={18} />
                        <span>{warehouse.name}</span>
                        <Badge variant="info">{warehouse.short_code}</Badge>
                      </div>
                      {warehouse.address && (
                        <div className="warehouse-address">{warehouse.address}</div>
                      )}
                    </div>
                    <div className="warehouse-actions" onClick={(e) => e.stopPropagation()}>
                      <button
                        className="action-btn"
                        onClick={() => handleOpenWarehouseModal(warehouse)}
                        title="Edit"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        className="action-btn add"
                        onClick={() => handleOpenLocationModal(warehouse.id)}
                        title="Add Location"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>

                  {expandedWarehouses.has(warehouse.id) && (
                    <div className="warehouse-locations">
                      {!warehouseLocations[warehouse.id] ? (
                        <div className="locations-loading">
                          <Spinner size="small" />
                        </div>
                      ) : warehouseLocations[warehouse.id].length === 0 ? (
                        <div className="locations-empty">
                          No locations defined.{' '}
                          <button onClick={() => handleOpenLocationModal(warehouse.id)}>
                            Add one
                          </button>
                        </div>
                      ) : (
                        <div className="locations-list">
                          {warehouseLocations[warehouse.id].map((location) => (
                            <div key={location.id} className="location-item">
                              <MapPin size={14} />
                              <span>{location.name}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Warehouse Modal */}
      {showWarehouseModal && (
        <div className="modal-overlay" onClick={handleCloseWarehouseModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingWarehouse ? 'Edit Warehouse' : 'Add Warehouse'}</h2>
              <button className="close-btn" onClick={handleCloseWarehouseModal}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmitWarehouse}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}
                <div className="form-group">
                  <label>Warehouse Name *</label>
                  <Input
                    value={warehouseForm.name}
                    onChange={(e) => setWarehouseForm({ ...warehouseForm, name: e.target.value })}
                    placeholder="e.g., Main Warehouse"
                  />
                </div>
                <div className="form-group">
                  <label>Short Code *</label>
                  <Input
                    value={warehouseForm.short_code}
                    onChange={(e) => setWarehouseForm({ ...warehouseForm, short_code: e.target.value.toUpperCase() })}
                    placeholder="e.g., WH01"
                    disabled={!!editingWarehouse}
                    maxLength={10}
                  />
                  {!editingWarehouse && (
                    <span className="form-hint">A unique identifier for this warehouse</span>
                  )}
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <Input
                    value={warehouseForm.address}
                    onChange={(e) => setWarehouseForm({ ...warehouseForm, address: e.target.value })}
                    placeholder="e.g., 123 Industrial Ave, City"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <Button type="button" variant="secondary" onClick={handleCloseWarehouseModal}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? <Spinner size="small" /> : (editingWarehouse ? 'Update' : 'Create')}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Location Modal */}
      {showLocationModal && (
        <div className="modal-overlay" onClick={handleCloseLocationModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Location</h2>
              <button className="close-btn" onClick={handleCloseLocationModal}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmitLocation}>
              <div className="modal-body">
                {formError && <div className="form-error">{formError}</div>}
                <div className="form-group">
                  <label>Location Name *</label>
                  <Input
                    value={locationForm.name}
                    onChange={(e) => setLocationForm({ ...locationForm, name: e.target.value })}
                    placeholder="e.g., Shelf A1, Zone B, etc."
                  />
                </div>
              </div>
              <div className="modal-footer">
                <Button type="button" variant="secondary" onClick={handleCloseLocationModal}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? <Spinner size="small" /> : 'Create Location'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

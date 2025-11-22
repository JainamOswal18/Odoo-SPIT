import React, { useState, useEffect } from 'react';
import { Search, Edit2, X, Check } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Spinner } from '../ui/Spinner';
import { stockAPI } from '../../services/api';
import './StockOverview.css';

interface StockItem {
    id: number;
    product_id: number;
    product_name: string;
    sku: string;
    per_unit_cost: number;
    quantity_on_hand: number;
    reorder_level: number;
    location_name: string;
    warehouse_name: string;
}

export const StockOverview: React.FC = () => {
    const [stockItems, setStockItems] = useState<StockItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editQuantity, setEditQuantity] = useState<number>(0);
    const [updating, setUpdating] = useState(false);

    const fetchStock = async () => {
        try {
            setLoading(true);
            const response = await stockAPI.getAll();
            setStockItems(response.data || []);
        } catch (error) {
            console.error('Failed to fetch stock:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStock();
    }, []);

    const filteredItems = stockItems.filter(item =>
        item.product_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleEdit = (item: StockItem) => {
        setEditingId(item.id);
        setEditQuantity(item.quantity_on_hand);
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setEditQuantity(0);
    };

    const handleSaveEdit = async (id: number) => {
        setUpdating(true);
        try {
            await stockAPI.update(id, editQuantity);
            await fetchStock();
            setEditingId(null);
        } catch (error) {
            console.error('Failed to update stock:', error);
            alert('Failed to update stock');
        } finally {
            setUpdating(false);
        }
    };

    return (
        <Card className="stock-overview-card">
            <div className="stock-header">
                <h3>Stock</h3>
                <div className="stock-actions">
                    <div className="stock-search">
                        <Search className="stock-search-icon" />
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            <div className="stock-table-container">
                {loading ? (
                    <div className="stock-loading">
                        <Spinner size="medium" />
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="stock-empty">
                        <p>No stock items found</p>
                    </div>
                ) : (
                    <table className="stock-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Location</th>
                                <th>Per Unit Cost</th>
                                <th>On Hand</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredItems.slice(0, 10).map((item) => (
                                <tr key={item.id}>
                                    <td className="product-name">
                                        <div>{item.product_name}</div>
                                        <small className="text-muted">{item.sku}</small>
                                    </td>
                                    <td>
                                        <small>{item.warehouse_name} - {item.location_name}</small>
                                    </td>
                                    <td>${item.per_unit_cost?.toFixed(2) || '0.00'}</td>
                                    <td>
                                        {editingId === item.id ? (
                                            <input
                                                type="number"
                                                className="edit-quantity-input"
                                                value={editQuantity}
                                                onChange={(e) => setEditQuantity(parseInt(e.target.value) || 0)}
                                                min="0"
                                                autoFocus
                                            />
                                        ) : (
                                            <Badge variant={item.quantity_on_hand <= item.reorder_level ? 'warning' : 'success'}>
                                                {item.quantity_on_hand}
                                            </Badge>
                                        )}
                                    </td>
                                    <td>
                                        {editingId === item.id ? (
                                            <div className="edit-actions">
                                                <button
                                                    className="action-btn save"
                                                    onClick={() => handleSaveEdit(item.id)}
                                                    disabled={updating}
                                                    title="Save"
                                                >
                                                    {updating ? <Spinner size="small" /> : <Check size={16} />}
                                                </button>
                                                <button
                                                    className="action-btn cancel"
                                                    onClick={handleCancelEdit}
                                                    disabled={updating}
                                                    title="Cancel"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                className="action-btn"
                                                onClick={() => handleEdit(item)}
                                                title="Update Stock"
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
            {filteredItems.length > 10 && (
                <div className="stock-footer">
                    <p>Showing 10 of {filteredItems.length} items</p>
                </div>
            )}
        </Card>
    );
};

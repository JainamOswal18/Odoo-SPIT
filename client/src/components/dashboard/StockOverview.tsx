import React from 'react';
import { Search, Edit2 } from 'lucide-react';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import './StockOverview.css';

interface StockItem {
    id: string;
    product: string;
    perUnitCost: number;
    onHand: number;
    freeToUse: number;
}

const mockStockData: StockItem[] = [
    { id: '1', product: 'Desk', perUnitCost: 3000, onHand: 50, freeToUse: 45 },
    { id: '2', product: 'Table', perUnitCost: 3000, onHand: 50, freeToUse: 50 },
    { id: '3', product: 'Chair', perUnitCost: 1500, onHand: 120, freeToUse: 110 },
    { id: '4', product: 'Monitor', perUnitCost: 12000, onHand: 30, freeToUse: 28 },
    { id: '5', product: 'Keyboard', perUnitCost: 800, onHand: 200, freeToUse: 195 },
];

export const StockOverview: React.FC = () => {
    return (
        <Card className="stock-overview-card">
            <div className="stock-header">
                <h3>Stock</h3>
                <div className="stock-actions">
                    <div className="stock-search">
                        <Search className="stock-search-icon" />
                        <input type="text" placeholder="Search products..." />
                    </div>
                </div>
            </div>

            <div className="stock-table-container">
                <table className="stock-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Per Unit Cost</th>
                            <th>On Hand</th>
                            <th>Free to Use</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {mockStockData.map((item) => (
                            <tr key={item.id}>
                                <td className="product-name">{item.product}</td>
                                <td>{item.perUnitCost.toLocaleString()} Rs</td>
                                <td>
                                    <Badge variant={item.onHand < 40 ? 'warning' : 'success'}>
                                        {item.onHand}
                                    </Badge>
                                </td>
                                <td>{item.freeToUse}</td>
                                <td>
                                    <button className="action-btn" title="Update Stock">
                                        <Edit2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className="stock-footer">
                <p>User must be able to update the stock from here.</p>
            </div>
        </Card>
    );
};

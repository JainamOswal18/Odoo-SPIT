import React, { useState, useEffect } from 'react';
import { Search, History, TruckIcon, Send, ArrowLeftRight, ClipboardList } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { operationsAPI } from '../services/api';
import './MoveHistory.css';

interface MoveRecord {
  id: number;
  operation_id: number;
  operation_type: string;
  operation_reference: string;
  product_id: number;
  product_name: string;
  sku: string;
  from_location_id: number | null;
  from_location_name: string | null;
  to_location_id: number | null;
  to_location_name: string | null;
  quantity: number;
  created_at: string;
}

export const MoveHistory: React.FC = () => {
  const [moves, setMoves] = useState<MoveRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchMoveHistory = async () => {
    try {
      setLoading(true);
      const response = await operationsAPI.getMoveHistory(searchQuery || undefined);
      setMoves(response.data);
    } catch (error) {
      console.error('Failed to fetch move history:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMoveHistory();
  }, [searchQuery]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'receipt':
        return <TruckIcon size={16} />;
      case 'delivery':
        return <Send size={16} />;
      case 'transfer':
        return <ArrowLeftRight size={16} />;
      case 'adjustment':
        return <ClipboardList size={16} />;
      default:
        return <History size={16} />;
    }
  };

  const getTypeBadgeVariant = (type: string) => {
    switch (type) {
      case 'receipt':
        return 'success';
      case 'delivery':
        return 'info';
      case 'transfer':
        return 'warning';
      case 'adjustment':
        return 'neutral';
      default:
        return 'neutral';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="move-history-page">
      <div className="page-header">
        <div className="header-left">
          <History size={24} />
          <h1>Stock Move History</h1>
          <Badge variant="neutral">{moves.length} records</Badge>
        </div>
      </div>

      <Card className="move-history-filters">
        <div className="filters-row">
          <div className="search-box">
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Search by product name, SKU, or reference..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </Card>

      <Card className="move-history-table-card">
        {loading ? (
          <div className="loading-container">
            <Spinner size="large" />
          </div>
        ) : moves.length === 0 ? (
          <div className="empty-state">
            <History size={48} />
            <h3>No move history found</h3>
            <p>Stock movements will appear here once operations are validated</p>
          </div>
        ) : (
          <table className="move-history-table">
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Reference</th>
                <th>Type</th>
                <th>Product</th>
                <th>From</th>
                <th>To</th>
                <th>Quantity</th>
              </tr>
            </thead>
            <tbody>
              {moves.map((move) => (
                <tr key={move.id}>
                  <td className="date">{formatDate(move.created_at)}</td>
                  <td className="reference">{move.operation_reference}</td>
                  <td>
                    <Badge variant={getTypeBadgeVariant(move.operation_type)} className="type-badge">
                      {getTypeIcon(move.operation_type)}
                      <span>{move.operation_type}</span>
                    </Badge>
                  </td>
                  <td className="product">
                    <div className="product-info">
                      <span className="product-name">{move.product_name}</span>
                      <span className="product-sku">{move.sku}</span>
                    </div>
                  </td>
                  <td className="location">
                    {move.from_location_name || <span className="text-muted">External</span>}
                  </td>
                  <td className="location">
                    {move.to_location_name || <span className="text-muted">External</span>}
                  </td>
                  <td className="quantity">
                    <span className={move.quantity > 0 ? 'positive' : 'negative'}>
                      {move.quantity > 0 ? '+' : ''}{move.quantity}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
};

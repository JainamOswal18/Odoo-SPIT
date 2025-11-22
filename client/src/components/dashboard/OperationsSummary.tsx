import React, { useState, useEffect } from 'react';
import { TruckIcon, Send } from 'lucide-react';
import { Card } from '../ui/Card';
import { Spinner } from '../ui/Spinner';
import { dashboardAPI } from '../../services/api';
import './OperationsSummary.css';

interface DashboardStats {
    receipts: {
        toReceive: number;
        late: number;
        total: number;
    };
    deliveries: {
        toDeliver: number;
        late: number;
        waiting: number;
        total: number;
    };
}

export const OperationsSummary: React.FC = () => {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await dashboardAPI.getStats();
                // Transform API response to match our interface
                const data = response.data;
                setStats({
                    receipts: {
                        toReceive: data.pending_receipts || 0,
                        late: data.late_receipts || 0,
                        total: data.total_receipts || 0,
                    },
                    deliveries: {
                        toDeliver: data.pending_deliveries || 0,
                        late: data.late_deliveries || 0,
                        waiting: data.waiting_deliveries || 0,
                        total: data.total_deliveries || 0,
                    },
                });
            } catch (error) {
                console.error('Failed to fetch dashboard stats:', error);
                // Set default values on error
                setStats({
                    receipts: { toReceive: 0, late: 0, total: 0 },
                    deliveries: { toDeliver: 0, late: 0, waiting: 0, total: 0 },
                });
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="operations-summary-grid">
                <Card className="operation-card receipt-card">
                    <div className="operation-loading">
                        <Spinner size="medium" />
                    </div>
                </Card>
                <Card className="operation-card delivery-card">
                    <div className="operation-loading">
                        <Spinner size="medium" />
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="operations-summary-grid">
            {/* Receipt Card */}
            <Card className="operation-card receipt-card">
                <div className="operation-header">
                    <h3>Receipts</h3>
                    <TruckIcon className="operation-icon" />
                </div>

                <div className="operation-content">
                    <button className="operation-main-btn">
                        <span className="count">{stats?.receipts.toReceive || 0}</span>
                        <span className="label">to receive</span>
                    </button>

                    <div className="operation-stats">
                        {(stats?.receipts.late || 0) > 0 && (
                            <div className="stat-row warning">
                                <span className="stat-count">{stats?.receipts.late}</span>
                                <span className="stat-label">Late</span>
                            </div>
                        )}
                        <div className="stat-row">
                            <span className="stat-count">{stats?.receipts.total || 0}</span>
                            <span className="stat-label">Operations</span>
                        </div>
                    </div>
                </div>
            </Card>

            {/* Delivery Card */}
            <Card className="operation-card delivery-card">
                <div className="operation-header">
                    <h3>Delivery Orders</h3>
                    <Send className="operation-icon" />
                </div>

                <div className="operation-content">
                    <button className="operation-main-btn">
                        <span className="count">{stats?.deliveries.toDeliver || 0}</span>
                        <span className="label">to deliver</span>
                    </button>

                    <div className="operation-stats">
                        {(stats?.deliveries.late || 0) > 0 && (
                            <div className="stat-row warning">
                                <span className="stat-count">{stats?.deliveries.late}</span>
                                <span className="stat-label">Late</span>
                            </div>
                        )}
                        {(stats?.deliveries.waiting || 0) > 0 && (
                            <div className="stat-row info">
                                <span className="stat-count">{stats?.deliveries.waiting}</span>
                                <span className="stat-label">Waiting</span>
                            </div>
                        )}
                        <div className="stat-row">
                            <span className="stat-count">{stats?.deliveries.total || 0}</span>
                            <span className="stat-label">Operations</span>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
};

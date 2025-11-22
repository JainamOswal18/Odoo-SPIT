import React from 'react';
import {
    Package,
    AlertTriangle,
    XCircle,
    TruckIcon,
    Send,
    ArrowLeftRight
} from 'lucide-react';
import { KPICard } from '../components/dashboard/KPICard';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import './Dashboard.css';

export const Dashboard: React.FC = () => {
    const kpis = [
        {
            title: 'Total Products in Stock',
            value: 1247,
            icon: Package,
            color: 'primary' as const,
            trend: { value: 12, isPositive: true }
        },
        {
            title: 'Low Stock Items',
            value: 23,
            icon: AlertTriangle,
            color: 'warning' as const,
            trend: { value: 5, isPositive: false }
        },
        {
            title: 'Out of Stock Items',
            value: 8,
            icon: XCircle,
            color: 'error' as const,
            trend: { value: 2, isPositive: false }
        },
        {
            title: 'Pending Receipts',
            value: 15,
            icon: TruckIcon,
            color: 'primary' as const
        },
        {
            title: 'Pending Deliveries',
            value: 32,
            icon: Send,
            color: 'primary' as const
        },
        {
            title: 'Internal Transfers Scheduled',
            value: 7,
            icon: ArrowLeftRight,
            color: 'primary' as const
        }
    ];

    const recentActivities = [
        {
            id: '1',
            type: 'receipt',
            description: 'Received 100 units of Steel Rods',
            time: '2 hours ago',
            status: 'done'
        },
        {
            id: '2',
            type: 'delivery',
            description: 'Delivered 50 units of Office Chairs',
            time: '4 hours ago',
            status: 'done'
        },
        {
            id: '3',
            type: 'transfer',
            description: 'Transferred items from Main Warehouse to Production Floor',
            time: '5 hours ago',
            status: 'done'
        },
        {
            id: '4',
            type: 'adjustment',
            description: 'Stock adjustment for damaged items',
            time: '1 day ago',
            status: 'done'
        }
    ];

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'done':
                return 'success';
            case 'waiting':
                return 'warning';
            case 'draft':
                return 'neutral';
            default:
                return 'info';
        }
    };

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div>
                    <h1 className="dashboard-title">Dashboard</h1>
                    <p className="dashboard-subtitle">Overview of your inventory operations</p>
                </div>
            </div>

            <div className="dashboard-kpis">
                {kpis.map((kpi, index) => (
                    <KPICard key={index} {...kpi} />
                ))}
            </div>

            <div className="dashboard-content">
                <Card className="dashboard-activity">
                    <div className="dashboard-card-header">
                        <h3>Recent Activity</h3>
                        <Badge variant="primary">{recentActivities.length} items</Badge>
                    </div>

                    <div className="activity-list">
                        {recentActivities.map((activity) => (
                            <div key={activity.id} className="activity-item">
                                <div className="activity-info">
                                    <div className="activity-description">{activity.description}</div>
                                    <div className="activity-time">{activity.time}</div>
                                </div>
                                <Badge variant={getStatusVariant(activity.status)}>
                                    {activity.status}
                                </Badge>
                            </div>
                        ))}
                    </div>
                </Card>

                <Card className="dashboard-quick-actions">
                    <div className="dashboard-card-header">
                        <h3>Quick Actions</h3>
                    </div>

                    <div className="quick-actions-grid">
                        <button className="quick-action-btn">
                            <TruckIcon className="quick-action-icon" />
                            <span>New Receipt</span>
                        </button>
                        <button className="quick-action-btn">
                            <Send className="quick-action-icon" />
                            <span>New Delivery</span>
                        </button>
                        <button className="quick-action-btn">
                            <ArrowLeftRight className="quick-action-icon" />
                            <span>New Transfer</span>
                        </button>
                        <button className="quick-action-btn">
                            <Package className="quick-action-icon" />
                            <span>Add Product</span>
                        </button>
                    </div>
                </Card>
            </div>
        </div>
    );
};

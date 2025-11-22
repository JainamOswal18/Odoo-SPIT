import React, { useState } from 'react';
import {
    TruckIcon,
    Send,
    ArrowLeftRight,
    Calendar,
    Search,
    MoreHorizontal,
    AlertTriangle
} from 'lucide-react';
import { DashboardCharts } from '../components/dashboard/DashboardCharts';
import { StockOverview } from '../components/dashboard/StockOverview';
import { WarehouseInfo } from '../components/dashboard/WarehouseInfo';
import { OperationsSummary } from '../components/dashboard/OperationsSummary';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import './Dashboard.css';

export const Dashboard: React.FC = () => {
    const [activityFilter, setActivityFilter] = useState('all');

    const allActivities = [
        {
            id: '1',
            type: 'receipt',
            description: 'Received 100 units of Steel Rods',
            time: '2 hours ago',
            status: 'done',
            warehouse: 'Main Warehouse'
        },
        {
            id: '2',
            type: 'delivery',
            description: 'Delivered 50 units of Office Chairs',
            time: '4 hours ago',
            status: 'done',
            warehouse: 'Distribution Center'
        },
        {
            id: '3',
            type: 'transfer',
            description: 'Transferred items to Production Floor',
            time: '5 hours ago',
            status: 'waiting',
            warehouse: 'Main Warehouse'
        }
    ];

    const filteredActivities = activityFilter === 'all'
        ? allActivities
        : allActivities.filter(a => a.type === activityFilter);

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'done': return 'success';
            case 'waiting': return 'warning';
            case 'draft': return 'neutral';
            default: return 'info';
        }
    };

    const currentDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <div className="dashboard">
            {/* Welcome Banner */}
            <div className="dashboard-welcome">
                <div className="welcome-content">
                    <h1 className="welcome-title">Welcome back, Inventory Manager</h1>
                    <p className="welcome-subtitle">Here's what's happening in your warehouses today.</p>
                </div>
                <div className="welcome-date">
                    <Calendar className="w-5 h-5" />
                    <span>{currentDate}</span>
                </div>
            </div>

            {/* Operations Summary (New) */}
            <OperationsSummary />

            {/* Main Content Grid */}
            <div className="dashboard-main-grid">
                {/* Left Column: Stock & Charts */}
                <div className="dashboard-left-col">
                    <StockOverview />
                    <DashboardCharts />
                </div>

                {/* Right Column: Warehouse & Activity */}
                <div className="dashboard-right-col">
                    <WarehouseInfo />

                    <Card className="dashboard-activity">
                        <div className="dashboard-card-header">
                            <div className="header-left">
                                <h3>Recent Operations</h3>
                                <Badge variant="primary">{filteredActivities.length} items</Badge>
                            </div>
                            <div className="header-actions">
                                <div className="search-box">
                                    <Search className="search-icon" />
                                    <input type="text" placeholder="Search..." />
                                </div>
                            </div>
                        </div>

                        <div className="activity-list">
                            {filteredActivities.map((activity) => (
                                <div key={activity.id} className="activity-item">
                                    <div className={`activity-icon-box type-${activity.type}`}>
                                        {activity.type === 'receipt' && <TruckIcon />}
                                        {activity.type === 'delivery' && <Send />}
                                        {activity.type === 'transfer' && <ArrowLeftRight />}
                                    </div>
                                    <div className="activity-info">
                                        <div className="activity-header">
                                            <span className="activity-description">{activity.description}</span>
                                        </div>
                                        <div className="activity-meta">
                                            <span className="activity-time">{activity.time}</span>
                                            <Badge variant={getStatusVariant(activity.status)}>
                                                {activity.status}
                                            </Badge>
                                        </div>
                                    </div>
                                    <button className="activity-more">
                                        <MoreHorizontal size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

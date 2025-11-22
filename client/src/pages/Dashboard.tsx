import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    TruckIcon,
    Send,
    ArrowLeftRight,
    Calendar,
    Search,
    ClipboardList,
    Package,
    RefreshCw
} from 'lucide-react';
import { DashboardCharts } from '../components/dashboard/DashboardCharts';
import { StockOverview } from '../components/dashboard/StockOverview';
import { WarehouseInfo } from '../components/dashboard/WarehouseInfo';
import { OperationsSummary } from '../components/dashboard/OperationsSummary';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../context/AuthContext';
import { operationsAPI } from '../services/api';
import './Dashboard.css';

interface Operation {
    id: number;
    reference: string;
    type: 'receipt' | 'delivery' | 'transfer' | 'adjustment';
    status: string;
    contact: string | null;
    created_at: string;
    product_count: number;
}

export const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [activityFilter, setActivityFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [recentOperations, setRecentOperations] = useState<Operation[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchRecentOperations();
    }, [activityFilter]);

    const fetchRecentOperations = async () => {
        try {
            setIsLoading(true);
            const type = activityFilter === 'all' ? undefined : activityFilter;
            const response = await operationsAPI.getAll(type, undefined, undefined, 1, 10);
            setRecentOperations(response.data || []);
        } catch (error) {
            console.error('Failed to fetch operations:', error);
            setRecentOperations([]);
        } finally {
            setIsLoading(false);
        }
    };

    const filteredActivities = recentOperations.filter(op => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            op.reference?.toLowerCase().includes(query) ||
            op.contact?.toLowerCase().includes(query) ||
            op.type.toLowerCase().includes(query)
        );
    });

    const getStatusVariant = (status: string) => {
        switch (status) {
            case 'done': return 'success';
            case 'waiting': return 'warning';
            case 'ready': return 'info';
            case 'draft': return 'neutral';
            case 'canceled': return 'error';
            default: return 'info';
        }
    };

    const getOperationIcon = (type: string) => {
        switch (type) {
            case 'receipt': return <TruckIcon />;
            case 'delivery': return <Send />;
            case 'transfer': return <ArrowLeftRight />;
            case 'adjustment': return <ClipboardList />;
            default: return <Package />;
        }
    };

    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffMins < 60) return `${diffMins} min ago`;
        if (diffHours < 24) return `${diffHours} hours ago`;
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString();
    };

    const getOperationDescription = (op: Operation) => {
        const typeLabel = op.type.charAt(0).toUpperCase() + op.type.slice(1);
        const productText = op.product_count === 1 ? 'product' : 'products';
        return `${typeLabel} - ${op.product_count} ${productText}`;
    };

    const currentDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const handleOperationClick = (type: string) => {
        switch (type) {
            case 'receipt':
                navigate('/receipts');
                break;
            case 'delivery':
                navigate('/deliveries');
                break;
            case 'transfer':
                navigate('/transfers');
                break;
            case 'adjustment':
                navigate('/adjustments');
                break;
            default:
                navigate('/move-history');
        }
    };

    return (
        <div className="dashboard">
            {/* Welcome Banner */}
            <div className="dashboard-welcome">
                <div className="welcome-content">
                    <h1 className="welcome-title">Welcome back, {user?.name || 'User'}</h1>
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
                                <button
                                    className="refresh-btn"
                                    onClick={fetchRecentOperations}
                                    title="Refresh"
                                >
                                    <RefreshCw size={16} className={isLoading ? 'spinning' : ''} />
                                </button>
                            </div>
                            <div className="header-actions">
                                <div className="search-box">
                                    <Search className="search-icon" />
                                    <input
                                        type="text"
                                        placeholder="Search operations..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="filter-tabs">
                            {['all', 'receipt', 'delivery', 'transfer', 'adjustment'].map((filter) => (
                                <button
                                    key={filter}
                                    className={`filter-tab ${activityFilter === filter ? 'active' : ''}`}
                                    onClick={() => setActivityFilter(filter)}
                                >
                                    {filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)}
                                </button>
                            ))}
                        </div>

                        <div className="activity-list">
                            {isLoading ? (
                                <div className="activity-loading">
                                    <Spinner />
                                    <span>Loading operations...</span>
                                </div>
                            ) : filteredActivities.length === 0 ? (
                                <div className="activity-empty">
                                    <Package size={40} />
                                    <p>No recent operations found</p>
                                </div>
                            ) : (
                                filteredActivities.map((activity) => (
                                    <div
                                        key={activity.id}
                                        className="activity-item"
                                        onClick={() => handleOperationClick(activity.type)}
                                    >
                                        <div className={`activity-icon-box type-${activity.type}`}>
                                            {getOperationIcon(activity.type)}
                                        </div>
                                        <div className="activity-info">
                                            <div className="activity-header">
                                                <span className="activity-description">
                                                    {getOperationDescription(activity)}
                                                </span>
                                                <span className="activity-ref">{activity.reference}</span>
                                            </div>
                                            <div className="activity-meta">
                                                <span className="activity-time">
                                                    {formatTimeAgo(activity.created_at)}
                                                </span>
                                                <Badge variant={getStatusVariant(activity.status)}>
                                                    {activity.status}
                                                </Badge>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

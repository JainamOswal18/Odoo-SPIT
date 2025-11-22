import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    TruckIcon,
    Send,
    ArrowLeftRight,
    ClipboardList,
    Package,
    RefreshCw,
    ArrowUpRight,
    Clock,
    CheckCircle2,
    AlertCircle,
    TrendingUp,
    Boxes
} from 'lucide-react';
import { DashboardCharts } from '../components/dashboard/DashboardCharts';
import { StockOverview } from '../components/dashboard/StockOverview';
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
    const [recentOperations, setRecentOperations] = useState<Operation[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchRecentOperations();
    }, [activityFilter]);

    const fetchRecentOperations = async () => {
        try {
            setIsLoading(true);
            const type = activityFilter === 'all' ? undefined : activityFilter;
            const response = await operationsAPI.getAll(type, undefined, undefined, 1, 8);
            setRecentOperations(response.data || []);
        } catch (error) {
            console.error('Failed to fetch operations:', error);
            setRecentOperations([]);
        } finally {
            setIsLoading(false);
        }
    };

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
            case 'receipt': return <TruckIcon size={18} />;
            case 'delivery': return <Send size={18} />;
            case 'transfer': return <ArrowLeftRight size={18} />;
            case 'adjustment': return <ClipboardList size={18} />;
            default: return <Package size={18} />;
        }
    };

    const formatTimeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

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

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 17) return 'Good afternoon';
        return 'Good evening';
    };

    const quickStats = [
        {
            label: 'Total Products',
            value: '1,234',
            change: '+12%',
            trend: 'up',
            icon: Boxes,
            color: 'primary'
        },
        {
            label: 'Pending Tasks',
            value: '23',
            change: '-5%',
            trend: 'down',
            icon: Clock,
            color: 'warning'
        },
        {
            label: 'Completed Today',
            value: '47',
            change: '+23%',
            trend: 'up',
            icon: CheckCircle2,
            color: 'success'
        },
        {
            label: 'Alerts',
            value: '3',
            change: 'New',
            trend: 'neutral',
            icon: AlertCircle,
            color: 'error'
        }
    ];

    return (
        <div className="dashboard">
            {/* Hero Section */}
            <div className="dashboard-hero">
                <div className="hero-content">
                    <div className="hero-text">
                        <span className="hero-greeting">{getGreeting()},</span>
                        <h1 className="hero-name">{user?.name || 'User'}</h1>
                        <p className="hero-subtitle">
                            Here's an overview of your warehouse operations
                        </p>
                    </div>
                    <div className="hero-stats">
                        {quickStats.map((stat, index) => (
                            <div key={index} className={`hero-stat-card ${stat.color}`}>
                                <div className="stat-icon-wrapper">
                                    <stat.icon size={20} />
                                </div>
                                <div className="stat-content">
                                    <span className="stat-value">{stat.value}</span>
                                    <span className="stat-label">{stat.label}</span>
                                </div>
                                <span className={`stat-change ${stat.trend}`}>
                                    {stat.trend === 'up' && <TrendingUp size={12} />}
                                    {stat.change}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Operations Summary Cards */}
            <OperationsSummary />

            {/* Main Content */}
            <div className="dashboard-content">
                {/* Left Side - Charts & Stock */}
                <div className="dashboard-main">
                    <DashboardCharts />
                    <StockOverview />
                </div>

                {/* Right Side - Activity Feed */}
                <div className="dashboard-sidebar">
                    <Card className="activity-card">
                        <div className="activity-header">
                            <div className="activity-title-section">
                                <h3>Recent Activity</h3>
                                <button
                                    className="refresh-btn"
                                    onClick={fetchRecentOperations}
                                    title="Refresh"
                                >
                                    <RefreshCw size={14} className={isLoading ? 'spinning' : ''} />
                                </button>
                            </div>
                            <button
                                className="view-all-btn"
                                onClick={() => navigate('/move-history')}
                            >
                                View all
                                <ArrowUpRight size={14} />
                            </button>
                        </div>

                        <div className="activity-filters">
                            {['all', 'receipt', 'delivery', 'transfer'].map((filter) => (
                                <button
                                    key={filter}
                                    className={`activity-filter ${activityFilter === filter ? 'active' : ''}`}
                                    onClick={() => setActivityFilter(filter)}
                                >
                                    {filter === 'all' ? 'All' : filter.charAt(0).toUpperCase() + filter.slice(1)}
                                </button>
                            ))}
                        </div>

                        <div className="activity-list">
                            {isLoading ? (
                                <div className="activity-loading">
                                    <Spinner size="small" />
                                    <span>Loading...</span>
                                </div>
                            ) : recentOperations.length === 0 ? (
                                <div className="activity-empty">
                                    <Package size={32} strokeWidth={1.5} />
                                    <p>No recent operations</p>
                                </div>
                            ) : (
                                recentOperations.map((activity) => (
                                    <div
                                        key={activity.id}
                                        className="activity-item"
                                        onClick={() => handleOperationClick(activity.type)}
                                    >
                                        <div className={`activity-icon type-${activity.type}`}>
                                            {getOperationIcon(activity.type)}
                                        </div>
                                        <div className="activity-details">
                                            <div className="activity-main">
                                                <span className="activity-type">
                                                    {activity.type.charAt(0).toUpperCase() + activity.type.slice(1)}
                                                </span>
                                                <span className="activity-ref">{activity.reference}</span>
                                            </div>
                                            <div className="activity-meta">
                                                <span className="activity-count">
                                                    {activity.product_count} {activity.product_count === 1 ? 'item' : 'items'}
                                                </span>
                                                <span className="activity-dot">·</span>
                                                <span className="activity-time">
                                                    {formatTimeAgo(activity.created_at)}
                                                </span>
                                            </div>
                                        </div>
                                        <Badge
                                            variant={getStatusVariant(activity.status)}
                                            className="activity-status"
                                        >
                                            {activity.status}
                                        </Badge>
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

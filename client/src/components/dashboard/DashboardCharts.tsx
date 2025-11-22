import React, { useState, useEffect } from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend
} from 'recharts';
import { Card } from '../ui/Card';
import { Spinner } from '../ui/Spinner';
import { dashboardAPI } from '../../services/api';
import './DashboardCharts.css';

interface StockMovementData {
    name: string;
    date: string;
    incoming: number;
    outgoing: number;
}

interface CategoryData {
    name: string;
    value: number;
    productCount: number;
}

const COLORS = ['#8b5cf6', '#ec4899', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

export const DashboardCharts: React.FC = () => {
    const [stockData, setStockData] = useState<StockMovementData[]>([]);
    const [categoryData, setCategoryData] = useState<CategoryData[]>([]);
    const [isLoadingStock, setIsLoadingStock] = useState(true);
    const [isLoadingCategory, setIsLoadingCategory] = useState(true);
    const [days, setDays] = useState(7);

    useEffect(() => {
        fetchStockMovement();
    }, [days]);

    useEffect(() => {
        fetchCategoryData();
    }, []);

    const fetchStockMovement = async () => {
        try {
            setIsLoadingStock(true);
            const response = await dashboardAPI.getStockMovement(days);
            setStockData(response.data || []);
        } catch (error) {
            console.error('Failed to fetch stock movement:', error);
            setStockData([]);
        } finally {
            setIsLoadingStock(false);
        }
    };

    const fetchCategoryData = async () => {
        try {
            setIsLoadingCategory(true);
            const response = await dashboardAPI.getInventoryByCategory();
            setCategoryData(response.data || []);
        } catch (error) {
            console.error('Failed to fetch category data:', error);
            setCategoryData([]);
        } finally {
            setIsLoadingCategory(false);
        }
    };

    const handleDaysChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setDays(parseInt(e.target.value));
    };

    return (
        <div className="dashboard-charts-grid">
            <Card className="chart-card">
                <div className="chart-header">
                    <h3>Stock Movement Overview</h3>
                    <select className="chart-filter" value={days} onChange={handleDaysChange}>
                        <option value={7}>Last 7 Days</option>
                        <option value={14}>Last 14 Days</option>
                        <option value={30}>Last 30 Days</option>
                    </select>
                </div>
                <div className="chart-container">
                    {isLoadingStock ? (
                        <div className="chart-loading">
                            <Spinner size="small" />
                            <span>Loading chart...</span>
                        </div>
                    ) : stockData.length === 0 ? (
                        <div className="chart-empty">
                            <p>No stock movement data available</p>
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                                data={stockData}
                                margin={{
                                    top: 10,
                                    right: 30,
                                    left: 0,
                                    bottom: 0,
                                }}
                            >
                                <defs>
                                    <linearGradient id="colorIncoming" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorOutgoing" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8} />
                                        <stop offset="95%" stopColor="#ec4899" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                                <XAxis
                                    dataKey="name"
                                    stroke="var(--color-text-secondary)"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <YAxis
                                    stroke="var(--color-text-secondary)"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'var(--color-bg-primary)',
                                        borderRadius: '8px',
                                        border: '1px solid var(--color-border)',
                                        boxShadow: 'var(--shadow-lg)'
                                    }}
                                    formatter={(value: number, name: string) => [
                                        value,
                                        name === 'incoming' ? 'Incoming' : 'Outgoing'
                                    ]}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="incoming"
                                    stroke="#8b5cf6"
                                    fillOpacity={1}
                                    fill="url(#colorIncoming)"
                                    strokeWidth={2}
                                    name="incoming"
                                />
                                <Area
                                    type="monotone"
                                    dataKey="outgoing"
                                    stroke="#ec4899"
                                    fillOpacity={1}
                                    fill="url(#colorOutgoing)"
                                    strokeWidth={2}
                                    name="outgoing"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </Card>

            <Card className="chart-card">
                <div className="chart-header">
                    <h3>Inventory by Category</h3>
                </div>
                <div className="chart-container">
                    {isLoadingCategory ? (
                        <div className="chart-loading">
                            <Spinner size="small" />
                            <span>Loading chart...</span>
                        </div>
                    ) : categoryData.length === 0 ? (
                        <div className="chart-empty">
                            <p>No inventory data available</p>
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                                    labelLine={false}
                                >
                                    {categoryData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: 'var(--color-bg-primary)',
                                        borderRadius: '8px',
                                        border: '1px solid var(--color-border)',
                                        boxShadow: 'var(--shadow-lg)'
                                    }}
                                    formatter={(value: number, name: string) => [
                                        `${value} units`,
                                        name
                                    ]}
                                />
                                <Legend
                                    verticalAlign="bottom"
                                    height={36}
                                    iconType="circle"
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </Card>
        </div>
    );
};

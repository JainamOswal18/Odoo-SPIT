import React from 'react';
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
import './DashboardCharts.css';

const stockData = [
    { name: 'Mon', incoming: 40, outgoing: 24 },
    { name: 'Tue', incoming: 30, outgoing: 13 },
    { name: 'Wed', incoming: 20, outgoing: 58 },
    { name: 'Thu', incoming: 27, outgoing: 39 },
    { name: 'Fri', incoming: 18, outgoing: 48 },
    { name: 'Sat', incoming: 23, outgoing: 38 },
    { name: 'Sun', incoming: 34, outgoing: 43 },
];

const categoryData = [
    { name: 'Electronics', value: 400 },
    { name: 'Furniture', value: 300 },
    { name: 'Materials', value: 300 },
    { name: 'Tools', value: 200 },
];

const COLORS = ['#8b5cf6', '#ec4899', '#06b6d4', '#10b981'];

export const DashboardCharts: React.FC = () => {
    return (
        <div className="dashboard-charts-grid">
            <Card className="chart-card">
                <div className="chart-header">
                    <h3>Stock Movement Overview</h3>
                    <select className="chart-filter">
                        <option>Last 7 Days</option>
                        <option>Last 30 Days</option>
                        <option>This Year</option>
                    </select>
                </div>
                <div className="chart-container">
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
                            />
                            <Area
                                type="monotone"
                                dataKey="incoming"
                                stroke="#8b5cf6"
                                fillOpacity={1}
                                fill="url(#colorIncoming)"
                                strokeWidth={2}
                            />
                            <Area
                                type="monotone"
                                dataKey="outgoing"
                                stroke="#ec4899"
                                fillOpacity={1}
                                fill="url(#colorOutgoing)"
                                strokeWidth={2}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            <Card className="chart-card">
                <div className="chart-header">
                    <h3>Inventory by Category</h3>
                </div>
                <div className="chart-container">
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
                            />
                            <Legend
                                verticalAlign="bottom"
                                height={36}
                                iconType="circle"
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </Card>
        </div>
    );
};

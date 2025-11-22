import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Card } from '../ui/Card';

import './KPICard.css';

interface KPICardProps {
    title: string;
    value: number;
    icon: LucideIcon;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    color?: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'secondary';
}

export const KPICard: React.FC<KPICardProps> = ({
    title,
    value,
    icon: Icon,
    trend,
    color = 'primary'
}) => {
    return (
        <Card className="kpi-card" hoverable>
            <div className="kpi-card-content">
                <div className="kpi-card-info">
                    <div className="kpi-card-title">{title}</div>
                    <div className="kpi-card-value">{value.toLocaleString()}</div>
                    {trend && (
                        <div className={`kpi-card-trend ${trend.isPositive ? 'trend-positive' : 'trend-negative'}`}>
                            {trend.isPositive ? '+' : ''}{trend.value}% from last month
                        </div>
                    )}
                </div>
                <div className={`kpi-card-icon kpi-icon-${color}`}>
                    <Icon />
                </div>
            </div>
        </Card>
    );
};

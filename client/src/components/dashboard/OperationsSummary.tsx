import React from 'react';
import { TruckIcon, Send } from 'lucide-react';
import { Card } from '../ui/Card';
import './OperationsSummary.css';

export const OperationsSummary: React.FC = () => {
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
                        <span className="count">4</span>
                        <span className="label">to receive</span>
                    </button>

                    <div className="operation-stats">
                        <div className="stat-row warning">
                            <span className="stat-count">1</span>
                            <span className="stat-label">Late</span>
                        </div>
                        <div className="stat-row">
                            <span className="stat-count">6</span>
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
                        <span className="count">4</span>
                        <span className="label">to deliver</span>
                    </button>

                    <div className="operation-stats">
                        <div className="stat-row warning">
                            <span className="stat-count">1</span>
                            <span className="stat-label">Late</span>
                        </div>
                        <div className="stat-row info">
                            <span className="stat-count">2</span>
                            <span className="stat-label">Waiting</span>
                        </div>
                        <div className="stat-row">
                            <span className="stat-count">6</span>
                            <span className="stat-label">Operations</span>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
};

import React from 'react';
import { MapPin, Building2 } from 'lucide-react';
import { Card } from '../ui/Card';
import './WarehouseInfo.css';

export const WarehouseInfo: React.FC = () => {
    return (
        <Card className="warehouse-info-card">
            <div className="warehouse-header">
                <h3>Warehouse Details</h3>
                <button className="edit-btn">Edit</button>
            </div>

            <div className="warehouse-details">
                <div className="detail-group">
                    <label>Name</label>
                    <div className="detail-value">Main Warehouse</div>
                </div>

                <div className="detail-group">
                    <label>Short Code</label>
                    <div className="detail-value">WH-MAIN</div>
                </div>

                <div className="detail-group">
                    <label>Address</label>
                    <div className="detail-value">
                        123 Industrial Park,<br />
                        Sector 62, Noida,<br />
                        UP, India
                    </div>
                </div>
            </div>

            <div className="warehouse-stats">
                <div className="stat-item">
                    <Building2 size={20} className="stat-icon" />
                    <div className="stat-info">
                        <span className="stat-label">Capacity</span>
                        <span className="stat-value">85%</span>
                    </div>
                </div>
                <div className="stat-item">
                    <MapPin size={20} className="stat-icon" />
                    <div className="stat-info">
                        <span className="stat-label">Locations</span>
                        <span className="stat-value">12</span>
                    </div>
                </div>
            </div>
        </Card>
    );
};

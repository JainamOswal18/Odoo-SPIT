import React from 'react';
import { Search, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

export const Header: React.FC = () => {
    const { user } = useAuth();

    return (
        <header className="header">
            <div className="header-search">
                <Search className="header-search-icon" />
                <input
                    type="text"
                    placeholder="Search products, SKU, documents..."
                    className="header-search-input"
                />
            </div>

            <div className="header-actions">
                <button className="header-notification">
                    <Bell className="header-icon" />
                    <span className="header-notification-badge">3</span>
                </button>

                <div className="header-user">
                    <div className="header-user-avatar">
                        {user?.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="header-user-info">
                        <div className="header-user-name">{user?.name}</div>
                        <div className="header-user-role">
                            {user?.role.replace('_', ' ')}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

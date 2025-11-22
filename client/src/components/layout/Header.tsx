import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    Search,
    Bell,
    Plus,
    ChevronDown,
    Settings,
    User,
    LogOut,
    HelpCircle,
    Command
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

const pageTitles: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/products': 'Products',
    '/receipts': 'Receipts',
    '/deliveries': 'Deliveries',
    '/transfers': 'Internal Transfers',
    '/adjustments': 'Adjustments',
    '/move-history': 'Move History',
    '/settings': 'Settings',
    '/profile': 'My Profile'
};

export const Header: React.FC = () => {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [showQuickActions, setShowQuickActions] = useState(false);

    const currentTitle = pageTitles[location.pathname] || 'Dashboard';

    const quickActions = [
        { label: 'New Receipt', path: '/receipts', color: 'info' },
        { label: 'New Delivery', path: '/deliveries', color: 'pink' },
        { label: 'New Transfer', path: '/transfers', color: 'neutral' },
        { label: 'New Adjustment', path: '/adjustments', color: 'warning' },
    ];

    return (
        <header className="header">
            <div className="header-left">
                <div className="header-title-section">
                    <h1 className="header-page-title">{currentTitle}</h1>
                    <span className="header-breadcrumb">
                        Home / {currentTitle}
                    </span>
                </div>
            </div>

            <div className="header-center">
                <div className="header-search">
                    <Search className="header-search-icon" />
                    <input
                        type="text"
                        placeholder="Search anything..."
                        className="header-search-input"
                    />
                    <div className="header-search-shortcut">
                        <Command size={12} />
                        <span>K</span>
                    </div>
                </div>
            </div>

            <div className="header-right">
                {/* Quick Add Button */}
                <div className="header-quick-add-wrapper">
                    <button
                        className="header-quick-add"
                        onClick={() => setShowQuickActions(!showQuickActions)}
                    >
                        <Plus size={18} />
                        <span>Quick Add</span>
                        <ChevronDown size={14} />
                    </button>

                    {showQuickActions && (
                        <>
                            <div
                                className="header-dropdown-overlay"
                                onClick={() => setShowQuickActions(false)}
                            />
                            <div className="header-quick-menu">
                                {quickActions.map((action) => (
                                    <button
                                        key={action.path}
                                        className={`quick-menu-item ${action.color}`}
                                        onClick={() => {
                                            navigate(action.path);
                                            setShowQuickActions(false);
                                        }}
                                    >
                                        <Plus size={14} />
                                        {action.label}
                                    </button>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                {/* Help Button */}
                <button className="header-icon-btn" title="Help & Support">
                    <HelpCircle size={20} />
                </button>

                {/* Notifications */}
                <button className="header-icon-btn header-notification" title="Notifications">
                    <Bell size={20} />
                    <span className="header-notification-badge">3</span>
                </button>

                {/* User Menu */}
                <div className="header-user-wrapper">
                    <button
                        className="header-user"
                        onClick={() => setShowUserMenu(!showUserMenu)}
                    >
                        <div className="header-user-avatar">
                            {user?.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="header-user-info">
                            <div className="header-user-name">{user?.name}</div>
                            <div className="header-user-role">
                                {user?.role.replace('_', ' ')}
                            </div>
                        </div>
                        <ChevronDown size={14} className="header-user-chevron" />
                    </button>

                    {showUserMenu && (
                        <>
                            <div
                                className="header-dropdown-overlay"
                                onClick={() => setShowUserMenu(false)}
                            />
                            <div className="header-user-menu">
                                <div className="user-menu-header">
                                    <div className="user-menu-avatar">
                                        {user?.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="user-menu-info">
                                        <span className="user-menu-name">{user?.name}</span>
                                        <span className="user-menu-email">{user?.email}</span>
                                    </div>
                                </div>
                                <div className="user-menu-divider" />
                                <button
                                    className="user-menu-item"
                                    onClick={() => {
                                        navigate('/profile');
                                        setShowUserMenu(false);
                                    }}
                                >
                                    <User size={16} />
                                    My Profile
                                </button>
                                <button
                                    className="user-menu-item"
                                    onClick={() => {
                                        navigate('/settings');
                                        setShowUserMenu(false);
                                    }}
                                >
                                    <Settings size={16} />
                                    Settings
                                </button>
                                <div className="user-menu-divider" />
                                <button
                                    className="user-menu-item user-menu-logout"
                                    onClick={logout}
                                >
                                    <LogOut size={16} />
                                    Sign out
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
};

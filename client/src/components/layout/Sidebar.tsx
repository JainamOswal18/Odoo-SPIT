import React, { useState, useEffect, useMemo } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    TruckIcon,
    Send,
    ArrowLeftRight,
    ClipboardList,
    History,
    Settings,
    User,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Shield,
    type LucideIcon
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { hasPermission, formatRoleName } from '../../utils/permissions';
import './Sidebar.css';

interface MenuItem {
    path: string;
    icon: LucideIcon;
    label: string;
    permission?: string;
}

interface MenuGroup {
    label: string;
    isGroup: true;
    items: MenuItem[];
}

export const Sidebar: React.FC = () => {
    const { user, logout } = useAuth();
    const [isCollapsed, setIsCollapsed] = useState(false);

    // Load collapsed state from localStorage
    useEffect(() => {
        const savedState = localStorage.getItem('sidebarCollapsed');
        if (savedState !== null) {
            setIsCollapsed(JSON.parse(savedState));
        }
    }, []);

    // Save collapsed state to localStorage
    const toggleSidebar = () => {
        const newState = !isCollapsed;
        setIsCollapsed(newState);
        localStorage.setItem('sidebarCollapsed', JSON.stringify(newState));
        // Dispatch custom event to notify other components
        window.dispatchEvent(new Event('sidebarToggle'));
    };

    const allMenuItems: (MenuItem | MenuGroup)[] = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/products', icon: Package, label: 'Products' },
        {
            label: 'Operations',
            isGroup: true,
            items: [
                { path: '/receipts', icon: TruckIcon, label: 'Receipts' },
                { path: '/deliveries', icon: Send, label: 'Deliveries' },
                { path: '/transfers', icon: ArrowLeftRight, label: 'Internal Transfers' },
                { path: '/adjustments', icon: ClipboardList, label: 'Adjustments', permission: 'canAdjustStock' },
                { path: '/move-history', icon: History, label: 'Move History' }
            ]
        },
        { path: '/settings', icon: Settings, label: 'Settings', permission: 'canAccessSettings' }
    ];

    // Filter menu items based on user permissions
    const menuItems = useMemo(() => {
        return allMenuItems.map(item => {
            if ('isGroup' in item && item.isGroup) {
                // Filter group items based on permissions
                const filteredItems = item.items.filter(subItem => {
                    if (!subItem.permission) return true;
                    return hasPermission(user?.role, subItem.permission as keyof ReturnType<typeof import('../../utils/permissions').getPermissions>);
                });
                return { ...item, items: filteredItems };
            }
            // Filter top-level items
            const menuItem = item as MenuItem;
            if (menuItem.permission) {
                if (!hasPermission(user?.role, menuItem.permission as keyof ReturnType<typeof import('../../utils/permissions').getPermissions>)) {
                    return null;
                }
            }
            return item;
        }).filter(Boolean) as (MenuItem | MenuGroup)[];
    }, [user?.role]);

    const getRoleBadgeClass = (role: string | undefined) => {
        if (role === 'admin') return 'role-admin';
        if (role === 'inventory_manager') return 'role-manager';
        return 'role-staff';
    };

    return (
        <aside className={`sidebar ${isCollapsed ? 'sidebar-collapsed' : ''}`}>
            <div className="sidebar-header">
                {!isCollapsed && (
                    <>
                        <h1 className="sidebar-logo">StockMaster</h1>
                        <p className="sidebar-tagline">Inventory Management</p>
                    </>
                )}
                {isCollapsed && (
                    <div className="sidebar-logo-collapsed">SM</div>
                )}
            </div>

            <button
                className="sidebar-toggle"
                onClick={toggleSidebar}
                aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
                {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>

            <nav className="sidebar-nav">
                {menuItems.map((item, index) => {
                    if ('isGroup' in item && item.isGroup) {
                        if (item.items.length === 0) return null;
                        return (
                            <div key={index} className="sidebar-group">
                                {!isCollapsed && (
                                    <div className="sidebar-group-label">{item.label}</div>
                                )}
                                {item.items?.map((subItem) => (
                                    <NavLink
                                        key={subItem.path}
                                        to={subItem.path}
                                        className={({ isActive }) =>
                                            `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                                        }
                                        title={isCollapsed ? subItem.label : ''}
                                    >
                                        <subItem.icon className="sidebar-icon" />
                                        {!isCollapsed && <span>{subItem.label}</span>}
                                    </NavLink>
                                ))}
                            </div>
                        );
                    }

                    const menuItem = item as MenuItem;
                    const Icon = menuItem.icon;
                    return (
                        <NavLink
                            key={menuItem.path}
                            to={menuItem.path}
                            className={({ isActive }) =>
                                `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                            }
                            title={isCollapsed ? item.label : ''}
                        >
                            <Icon className="sidebar-icon" />
                            {!isCollapsed && <span>{item.label}</span>}
                        </NavLink>
                    );
                })}
            </nav>

            <div className="sidebar-footer">
                <NavLink
                    to="/profile"
                    className={({ isActive }) =>
                        `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                    }
                    title={isCollapsed ? 'My Profile' : ''}
                >
                    <User className="sidebar-icon" />
                    {!isCollapsed && <span>My Profile</span>}
                </NavLink>

                <button
                    onClick={logout}
                    className="sidebar-link sidebar-logout"
                    title={isCollapsed ? 'Logout' : ''}
                >
                    <LogOut className="sidebar-icon" />
                    {!isCollapsed && <span>Logout</span>}
                </button>

                {user && !isCollapsed && (
                    <div className="sidebar-user">
                        <div className="sidebar-user-avatar">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="sidebar-user-info">
                            <div className="sidebar-user-name">{user.name}</div>
                            <div className={`sidebar-user-role ${getRoleBadgeClass(user.role)}`}>
                                <Shield size={10} />
                                {formatRoleName(user.role)}
                            </div>
                        </div>
                    </div>
                )}

                {user && isCollapsed && (
                    <div className="sidebar-user-collapsed" title={`${user.name} (${formatRoleName(user.role)})`}>
                        <div className="sidebar-user-avatar">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                    </div>
                )}
            </div>
        </aside>
    );
};

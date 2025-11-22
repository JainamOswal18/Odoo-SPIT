import React, { useState, useEffect } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import './MainLayout.css';

interface MainLayoutProps {
    children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

    useEffect(() => {
        // Listen for sidebar state changes from localStorage
        const checkSidebarState = () => {
            const savedState = localStorage.getItem('sidebarCollapsed');
            if (savedState !== null) {
                setIsSidebarCollapsed(JSON.parse(savedState));
            }
        };

        // Check initial state
        checkSidebarState();

        // Listen for storage events (changes in other tabs)
        window.addEventListener('storage', checkSidebarState);

        // Custom event for same-tab updates
        const handleSidebarToggle = () => checkSidebarState();
        window.addEventListener('sidebarToggle', handleSidebarToggle);

        return () => {
            window.removeEventListener('storage', checkSidebarState);
            window.removeEventListener('sidebarToggle', handleSidebarToggle);
        };
    }, []);

    return (
        <div className="main-layout">
            <Sidebar />
            <div className={`main-content-wrapper ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
                <Header />
                <main className="main-content">
                    {children}
                </main>
            </div>
        </div>
    );
};

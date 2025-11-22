import React from 'react';
import './Badge.css';

export interface BadgeProps {
    children: React.ReactNode;
    variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'primary';
    size?: 'small' | 'medium';
    dot?: boolean;
    className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
    children,
    variant = 'neutral',
    size = 'medium',
    dot = false,
    className = ''
}) => {
    const classNames = [
        'badge',
        `badge-${variant}`,
        `badge-${size}`,
        dot && 'badge-dot',
        className
    ].filter(Boolean).join(' ');

    return (
        <span className={classNames}>
            {dot && <span className="badge-dot-indicator" />}
            {children}
        </span>
    );
};

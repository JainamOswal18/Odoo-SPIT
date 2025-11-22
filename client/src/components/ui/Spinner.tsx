import React from 'react';
import './Spinner.css';

export interface SpinnerProps {
    size?: 'small' | 'medium' | 'large';
    color?: 'primary' | 'white' | 'neutral';
    className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
    size = 'medium',
    color = 'primary',
    className = ''
}) => {
    const classNames = [
        'spinner',
        `spinner-${size}`,
        `spinner-${color}`,
        className
    ].filter(Boolean).join(' ');

    return <div className={classNames} />;
};

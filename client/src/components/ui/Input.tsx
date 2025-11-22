import React from 'react';
import './Input.css';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    fullWidth?: boolean;
}

export const Input: React.FC<InputProps> = ({
    label,
    error,
    helperText,
    leftIcon,
    rightIcon,
    fullWidth = false,
    className = '',
    id,
    ...props
}) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

    const classNames = [
        'input-wrapper',
        fullWidth && 'input-full-width',
        className
    ].filter(Boolean).join(' ');

    const inputClassNames = [
        'input',
        error && 'input-error',
        leftIcon && 'input-with-left-icon',
        rightIcon && 'input-with-right-icon'
    ].filter(Boolean).join(' ');

    return (
        <div className={classNames}>
            {label && (
                <label htmlFor={inputId} className="input-label">
                    {label}
                </label>
            )}
            <div className="input-container">
                {leftIcon && <span className="input-icon input-icon-left">{leftIcon}</span>}
                <input
                    id={inputId}
                    className={inputClassNames}
                    {...props}
                />
                {rightIcon && <span className="input-icon input-icon-right">{rightIcon}</span>}
            </div>
            {error && <span className="input-error-text">{error}</span>}
            {!error && helperText && <span className="input-helper-text">{helperText}</span>}
        </div>
    );
};

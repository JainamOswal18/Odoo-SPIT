import db from '../config/database.js';
import { OPERATION_PREFIXES } from './constants.js';

/**
Generate reference number (e.g., WH/IN/0001)
*/
export const generateReference = (type) => {
    const prefix = OPERATION_PREFIXES[type];

    const stmt = db.prepare(
        'SELECT reference FROM operations WHERE type = ? ORDER BY id DESC LIMIT 1'
    );
    const lastOp = stmt.get(type);
    let nextNumber = 1;
    if (lastOp?.reference) {
        const parts = lastOp.reference.split('/');
        nextNumber = parseInt(parts[2]) + 1;
    }
    return `${prefix}/${String(nextNumber).padStart(4, '0')}`;
};


/**
Generate 6-digit OTP code
*/
export const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};


/**
Check if OTP is valid (not expired)
*/
export const isOTPValid = (expiresAt) => {
    return new Date(expiresAt) > new Date();
};


/**
Sanitize user object (remove sensitive data)
*/
export const sanitizeUser = (user) => {
    const { password_hash, ...sanitized } = user;
    // Ensure login_id is included in the response
    return {
        ...sanitized,
        loginId: sanitized.login_id
    };
};
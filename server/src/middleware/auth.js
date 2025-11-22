import { verifyToken } from '../config/jwt.js';
import db from '../config/database.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
Authentication middleware - protect routes
*/
export const protect = asyncHandler(async (req, res, next) => {
    let token;
    // Check for token in Authorization header
    if (req.headers.authorization?.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized, no token provided'
        });
    }
    try {
        // Verify token
        const decoded = verifyToken(token);

        // Get user from database
        const stmt = db.prepare('SELECT id, login_id, email, name, mobile, role FROM users WHERE id = ?');
        const user = stmt.get(decoded.id);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found'
            });
        }
        // Attach user to request
        req.user = user;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized, token invalid or expired'
        });
    }
});

/**
Authorization middleware - check user roles
*/
export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Not authorized',
            });
        }
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `User role '${req.user.role}' is not authorized to access this route`,
            });
        }
        next();
    };
};
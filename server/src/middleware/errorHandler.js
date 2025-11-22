import { config, isDevelopment } from '../config/env.js';

/**
Global error handler middleware
*/
export const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
    // Handle SQLite errors
    if (err.code === 'SQLITE_CONSTRAINT') {
        statusCode = 400;
        if (err.message.includes('UNIQUE constraint failed')) {
            message = 'Duplicate entry detected';
        } else {
            message = 'Database constraint violation';
        }
    }
    // Handle JWT errors
    if (err.name === 'JsonWebTokenError') {
        statusCode = 401;
        message = 'Invalid token';
    }
    if (err.name === 'TokenExpiredError') {
        statusCode = 401;
        message = 'Token expired';
    }
    res.status(statusCode).json({
        success: false,
        message,
        ...(isDevelopment && { stack: err.stack }),
    });
};

/**
404 Not Found handler
*/
export const notFound = (req, res, next) => {
    const error = new Error(`Not Found - ${req.originalUrl}`);
    error.statusCode = 404;
    next(error);
};
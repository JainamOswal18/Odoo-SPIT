import bcrypt from 'bcryptjs';
import db from '../config/database.js';
import { generateToken } from '../config/jwt.js';
import { generateOTP, isOTPValid, sanitizeUser } from '../utils/helpers.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendOTPEmail, sendWelcomeEmail } from '../utils/emailService.js';

/**
@route POST /api/auth/register
@desc Register new user
@access Public
*/

export const register = asyncHandler(async (req, res) => {
    const { login_id, email, password, name, mobile, role } = req.body;

    // Validate role if provided
    const validRoles = ['warehouse_staff', 'inventory_manager'];
    const userRole = role && validRoles.includes(role) ? role : 'warehouse_staff';

    // Check if login_id already exists
    const checkLoginStmt = db.prepare('SELECT id FROM users WHERE login_id = ?');
    const existingLoginId = checkLoginStmt.get(login_id);
    if (existingLoginId) {
        return res.status(400).json({
            success: false,
            message: 'Login ID already taken. Please choose a different one.'
        });
    }

    // Check if email already exists
    const checkEmailStmt = db.prepare('SELECT id FROM users WHERE email = ?');
    const existingEmail = checkEmailStmt.get(email);
    if (existingEmail) {
        return res.status(400).json({
            success: false,
            message: 'User already exists with this email'
        });
    }

    // Hash password
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(password, salt);

    // Create user with login_id, role and mobile
    const insertStmt = db.prepare('INSERT INTO users (login_id, email, password_hash, name, mobile, role) VALUES (?, ?, ?, ?, ?, ?)');
    const result = insertStmt.run(login_id, email, passwordHash, name, mobile || null, userRole);

    // Send welcome email (non-blocking)
    sendWelcomeEmail(email, name).catch(err =>
        console.error('Failed to send welcome email:', err.message)
    );

    // Generate token
    const token = generateToken(result.lastInsertRowid);
    res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
            token,
            user: {
                id: result.lastInsertRowid,
                login_id,
                email,
                name,
                mobile: mobile || null,
                role: userRole
            },
        },
    });
});


/**
@route POST /api/auth/login
@desc Login user
@access Public
*/
export const login = asyncHandler(async (req, res) => {
    const { login_id, password } = req.body;
    // Get user by login_id
    const stmt = db.prepare('SELECT * FROM users WHERE login_id = ?');
    const user = stmt.get(login_id);
    if (!user) {
        return res.status(401).json({
            success: false,
            message: 'Invalid login ID or password'
        });
    }
    // Check password
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
        return res.status(401).json({
            success: false,
            message: 'Invalid login ID or password'
        });
    }
    // Generate token
    const token = generateToken(user.id);
    res.json({
        success: true,
        data: {
            token,
            user: sanitizeUser(user),
        },
    });
});


/**
@route GET /api/auth/me
@desc Get current user
@access Private
*/
export const getMe = asyncHandler(async (req, res) => {
    res.json({
        success: true,
        data: req.user,
    });
});


/**
@route POST /api/auth/request-otp
@desc Request OTP for password reset
@access Public
*/
export const requestOTP = asyncHandler(async (req, res) => {
    const { email } = req.body;
    // Check if user exists
    const stmt = db.prepare('SELECT id FROM users WHERE email = ?');
    const user = stmt.get(email);
    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'No user found with this email'
        });
    }
    // Generate OTP
    const otpCode = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    // Store OTP
    const insertStmt = db.prepare('INSERT INTO otp_codes (email, otp_code, expires_at) VALUES (?, ?, ?)');

    insertStmt.run(email, otpCode, expiresAt.toISOString());

    // Send OTP via email
    try {
        await sendOTPEmail(email, otpCode);
    } catch (error) {
        console.error('Failed to send OTP email:', error.message);
        // Don't fail the request - OTP is still stored and can be used
    }

    res.json({
        success: true,
        message: 'OTP sent to your email',
        // Remove this in production - only for development/testing
        ...(process.env.NODE_ENV === 'development' && { data: { otp: otpCode } }),
    });
});


/**
@route POST /api/auth/verify-otp
@desc Verify OTP code
@access Public
*/
export const verifyOTP = asyncHandler(async (req, res) => {
    const { email, otp } = req.body;
    // Get OTP record
    const stmt = db.prepare('SELECT * FROM otp_codes WHERE email = ? AND otp_code = ? AND used = 0 ORDER BY created_at DESC LIMIT 1');
    const otpRecord = stmt.get(email, otp);
    if (!otpRecord) {
        return res.status(400).json({
            success: false,
            message: 'Invalid OTP code'
        });
    }
    // Check expiration
    if (!isOTPValid(otpRecord.expires_at)) {
        return res.status(400).json({
            success: false,
            message: 'OTP has expired. Please request a new one'
        });
    }
    // Mark OTP as used
    const updateStmt = db.prepare('UPDATE otp_codes SET used = 1 WHERE id = ?');
    updateStmt.run(otpRecord.id);
    res.json({
        success: true,
        message: 'OTP verified successfully',
    });
});


/**
@route POST /api/auth/reset-password
@desc Reset password with OTP
@access Public
*/
export const resetPassword = asyncHandler(async (req, res) => {
    const { email, otp, newPassword } = req.body;
    // Verify OTP again
    const otpStmt = db.prepare('SELECT * FROM otp_codes WHERE email = ? AND otp_code = ? AND used = 0 ORDER BY created_at DESC LIMIT 1');
    const otpRecord = otpStmt.get(email, otp);
    if (!otpRecord || !isOTPValid(otpRecord.expires_at)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid or expired OTP'
        });
    }
    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);
    // Update password
    const updateUserStmt = db.prepare('UPDATE users SET password_hash = ? WHERE email = ?');
    updateUserStmt.run(passwordHash, email);
    // Mark OTP as used
    const updateOtpStmt = db.prepare('UPDATE otp_codes SET used = 1 WHERE id = ?');
    updateOtpStmt.run(otpRecord.id);
    res.json({
        success: true,
        message: 'Password reset successfully',
    });
});


/**
@route PUT /api/auth/profile
@desc Update user profile
@access Private
*/
export const updateProfile = asyncHandler(async (req, res) => {
    const { name, mobile } = req.body;
    const userId = req.user.id;

    // Build update query dynamically based on provided fields
    const updates = [];
    const values = [];

    if (name !== undefined) {
        updates.push('name = ?');
        values.push(name);
    }
    if (mobile !== undefined) {
        updates.push('mobile = ?');
        values.push(mobile);
    }

    if (updates.length === 0) {
        return res.status(400).json({
            success: false,
            message: 'No fields to update'
        });
    }

    values.push(userId);
    const updateStmt = db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`);
    updateStmt.run(...values);

    // Fetch updated user
    const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
    const updatedUser = stmt.get(userId);

    res.json({
        success: true,
        message: 'Profile updated successfully',
        data: sanitizeUser(updatedUser)
    });
});


/**
@route PUT /api/auth/change-password
@desc Change password (when logged in)
@access Private
*/
export const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    // Get user with password
    const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
    const user = stmt.get(userId);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: 'User not found'
        });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
        return res.status(400).json({
            success: false,
            message: 'Current password is incorrect'
        });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    // Update password
    const updateStmt = db.prepare('UPDATE users SET password_hash = ? WHERE id = ?');
    updateStmt.run(passwordHash, userId);

    res.json({
        success: true,
        message: 'Password changed successfully'
    });
});
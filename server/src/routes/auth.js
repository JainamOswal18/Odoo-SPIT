import express from 'express';
import {
    register,
    login,
    getMe,
    requestOTP,
    verifyOTP,
    resetPassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { authLimiter, otpLimiter } from '../middleware/rateLimiter.js';
import {
    registerValidation,
    loginValidation,
    requestOTPValidation,
    verifyOTPValidation,
    resetPasswordValidation,
} from '../middleware/validation.js';

const router = express.Router();


router.post('/register', authLimiter, registerValidation, register);
router.post('/login', authLimiter, loginValidation, login);
router.get('/me', protect, getMe);
router.post('/request-otp', otpLimiter, requestOTPValidation, requestOTP);
router.post('/verify-otp', verifyOTPValidation, verifyOTP);
router.post('/reset-password', resetPasswordValidation, resetPassword);


export default router;
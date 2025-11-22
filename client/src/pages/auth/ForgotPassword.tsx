import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import './Auth.css';

type Step = 'email' | 'otp' | 'password';

export const ForgotPassword: React.FC = () => {
    const navigate = useNavigate();
    const { resetPassword, verifyOTP, updatePassword } = useAuth();
    const [step, setStep] = useState<Step>('email');
    const [email, setEmail] = useState('');
    const [mobile, setMobile] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);

    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email && !mobile) {
            setErrors({ email: 'Email or mobile number is required' });
            return;
        }

        if (email && !/\S+@\S+\.\S+/.test(email)) {
            setErrors({ email: 'Email is invalid' });
            return;
        }

        if (mobile && !/^[0-9]{10}$/.test(mobile)) {
            setErrors({ mobile: 'Mobile number must be 10 digits' });
            return;
        }

        setIsLoading(true);
        try {
            await resetPassword(email, mobile);
            setStep('otp');
            setErrors({});
        } catch (error) {
            setErrors({ email: 'Failed to send reset code' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleOTPSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!otp) {
            setErrors({ otp: 'OTP is required' });
            return;
        }

        setIsLoading(true);
        try {
            await verifyOTP(email, otp);
            setStep('password');
            setErrors({});
        } catch (error) {
            setErrors({ otp: 'Invalid OTP. Please try again.' });
        } finally {
            setIsLoading(false);
        }
    };

    const handlePasswordSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const newErrors: Record<string, string> = {};

        if (!newPassword) {
            newErrors.newPassword = 'Password is required';
        } else if (newPassword.length < 6) {
            newErrors.newPassword = 'Password must be at least 6 characters';
        }

        if (newPassword !== confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setIsLoading(true);
        try {
            await updatePassword(email, newPassword);
            navigate('/login');
        } catch (error) {
            setErrors({ newPassword: 'Failed to update password' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-content">
                <div className="auth-header">
                    <h1 className="auth-title">StockMaster</h1>
                    <p className="auth-subtitle">Inventory Management System</p>
                </div>

                <Card className="auth-card">
                    <div className="auth-card-header">
                        <h2>Reset Password</h2>
                        <p>
                            {step === 'email' && 'Enter your email or mobile number to receive a reset code'}
                            {step === 'otp' && 'Enter the 6-digit code sent to you'}
                            {step === 'password' && 'Create a new password for your account'}
                        </p>
                    </div>

                    {step === 'email' && (
                        <form onSubmit={handleEmailSubmit} className="auth-form">
                            <Input
                                type="email"
                                name="email"
                                label="Email Address"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setErrors({});
                                }}
                                error={errors.email}
                                leftIcon={<Mail />}
                                fullWidth
                            />

                            <Input
                                type="tel"
                                name="mobile"
                                label="Mobile Number (Optional)"
                                placeholder="Enter your mobile number"
                                value={mobile}
                                onChange={(e) => {
                                    setMobile(e.target.value);
                                    setErrors({});
                                }}
                                error={errors.mobile}
                                leftIcon={<Phone />}
                                fullWidth
                            />

                            <Button
                                type="submit"
                                variant="auth"
                                size="large"
                                fullWidth
                                isLoading={isLoading}
                            >
                                Send Reset Code
                            </Button>

                            <div className="text-center">
                                <Link to="/login" className="auth-link">
                                    Back to Sign In
                                </Link>
                            </div>
                        </form>
                    )}

                    {step === 'otp' && (
                        <form onSubmit={handleOTPSubmit} className="auth-form">
                            <Input
                                type="text"
                                name="otp"
                                label="Verification Code"
                                placeholder="Enter 6-digit code"
                                value={otp}
                                onChange={(e) => {
                                    setOtp(e.target.value);
                                    setErrors({});
                                }}
                                error={errors.otp}
                                maxLength={6}
                                fullWidth
                            />

                            <Button
                                type="submit"
                                variant="auth"
                                size="large"
                                fullWidth
                                isLoading={isLoading}
                            >
                                Verify Code
                            </Button>

                            <div className="text-center">
                                <button
                                    type="button"
                                    onClick={() => setStep('email')}
                                    className="auth-link"
                                >
                                    Use different email
                                </button>
                            </div>
                        </form>
                    )}

                    {step === 'password' && (
                        <form onSubmit={handlePasswordSubmit} className="auth-form">
                            <Input
                                type="password"
                                name="newPassword"
                                label="New Password"
                                placeholder="Create a new password"
                                value={newPassword}
                                onChange={(e) => {
                                    setNewPassword(e.target.value);
                                    setErrors({});
                                }}
                                error={errors.newPassword}
                                leftIcon={<Lock />}
                                fullWidth
                            />

                            <Input
                                type="password"
                                name="confirmPassword"
                                label="Confirm Password"
                                placeholder="Confirm your new password"
                                value={confirmPassword}
                                onChange={(e) => {
                                    setConfirmPassword(e.target.value);
                                    setErrors({});
                                }}
                                error={errors.confirmPassword}
                                leftIcon={<Lock />}
                                fullWidth
                            />

                            <Button
                                type="submit"
                                variant="auth"
                                size="large"
                                fullWidth
                                isLoading={isLoading}
                            >
                                Reset Password
                            </Button>
                        </form>
                    )}
                </Card>
            </div>
        </div>
    );
};

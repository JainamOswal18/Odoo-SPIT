import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, Phone, Sparkles, Shield, Zap, ArrowRight, AtSign } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import './AuthPage.css';

type AuthMode = 'login' | 'signup';

interface AuthPageProps {
    initialMode?: AuthMode;
}

export const AuthPage: React.FC<AuthPageProps> = ({ initialMode = 'login' }) => {
    const navigate = useNavigate();
    const { login, signup } = useAuth();
    const [mode, setMode] = useState<AuthMode>(initialMode);
    const [isLoading, setIsLoading] = useState(false);

    // Login form state - uses login_id
    const [loginData, setLoginData] = useState({
        login_id: '',
        password: ''
    });
    const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});

    // Signup form state - includes login_id and phone number
    const [signupData, setSignupData] = useState({
        login_id: '',
        name: '',
        email: '',
        mobile: '',
        password: '',
        confirmPassword: '',
        role: 'warehouse_staff'
    });
    const [signupErrors, setSignupErrors] = useState<Record<string, string>>({});

    const validateLogin = () => {
        const errors: Record<string, string> = {};

        if (!loginData.login_id) {
            errors.login_id = 'Login ID is required';
        } else if (loginData.login_id.length < 3) {
            errors.login_id = 'Login ID must be at least 3 characters';
        }

        if (!loginData.password) {
            errors.password = 'Password is required';
        }

        setLoginErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const validateSignup = () => {
        const errors: Record<string, string> = {};

        if (!signupData.login_id) {
            errors.login_id = 'Login ID is required';
        } else if (signupData.login_id.length < 3) {
            errors.login_id = 'Login ID must be at least 3 characters';
        } else if (!/^[a-zA-Z0-9_]+$/.test(signupData.login_id)) {
            errors.login_id = 'Only letters, numbers, and underscores allowed';
        }

        if (!signupData.name) {
            errors.name = 'Name is required';
        }

        if (!signupData.email) {
            errors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(signupData.email)) {
            errors.email = 'Please enter a valid email';
        }

        if (!signupData.mobile) {
            errors.mobile = 'Mobile number is required';
        } else if (!/^[0-9]{10}$/.test(signupData.mobile)) {
            errors.mobile = 'Please enter a valid 10-digit number';
        }

        if (!signupData.password) {
            errors.password = 'Password is required';
        } else if (signupData.password.length < 6) {
            errors.password = 'Password must be at least 6 characters';
        }

        if (signupData.password !== signupData.confirmPassword) {
            errors.confirmPassword = 'Passwords do not match';
        }

        setSignupErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleLoginSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateLogin()) return;

        setIsLoading(true);
        try {
            await login(loginData.login_id, loginData.password);
            navigate('/dashboard');
        } catch (error: any) {
            setLoginErrors({ password: error.message || 'Invalid login ID or password' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSignupSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateSignup()) return;

        setIsLoading(true);
        try {
            await signup(signupData.login_id, signupData.name, signupData.email, signupData.password, signupData.mobile, signupData.role);
            navigate('/dashboard');
        } catch (error: any) {
            setSignupErrors({ login_id: error.message || 'Signup failed. Please try again.' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setLoginData(prev => ({ ...prev, [name]: value }));
        if (loginErrors[name]) {
            const newErrors = { ...loginErrors };
            delete newErrors[name];
            setLoginErrors(newErrors);
        }
    };

    const handleSignupChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setSignupData(prev => ({ ...prev, [name]: value }));
        if (signupErrors[name]) {
            const newErrors = { ...signupErrors };
            delete newErrors[name];
            setSignupErrors(newErrors);
        }
    };

    return (
        <div className="auth-page">
            {/* Left Side - Modern Gradient Background */}
            <div className="auth-left">
                <div className="auth-gradient-bg"></div>
                <div className="auth-pattern"></div>
                <div className="auth-brand-content">
                    <div className="brand-header">
                        <div className="brand-logo-icon">
                            <Sparkles size={32} />
                        </div>
                        <h1 className="brand-logo">StockMaster</h1>
                        <p className="brand-tagline">Modern Inventory Management</p>
                    </div>

                    <div className="brand-features">
                        <div className="feature-item">
                            <div className="feature-icon-wrapper">
                                <Zap size={24} />
                            </div>
                            <div className="feature-text">
                                <h3>Lightning Fast</h3>
                                <p>Real-time inventory updates and analytics</p>
                            </div>
                        </div>
                        <div className="feature-item">
                            <div className="feature-icon-wrapper">
                                <Shield size={24} />
                            </div>
                            <div className="feature-text">
                                <h3>Secure & Reliable</h3>
                                <p>Enterprise-grade security for your data</p>
                            </div>
                        </div>
                        <div className="feature-item">
                            <div className="feature-icon-wrapper">
                                <Sparkles size={24} />
                            </div>
                            <div className="feature-text">
                                <h3>Smart Automation</h3>
                                <p>AI-powered insights and predictions</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="auth-left-footer">
                    <p>Trusted by 1,000+ businesses worldwide</p>
                </div>
            </div>

            {/* Right Side - Auth Form */}
            <div className="auth-right">
                <div className="auth-form-container">
                    <div className="auth-header">
                        <h2>{mode === 'login' ? 'Welcome back' : 'Get started'}</h2>
                        <p>
                            {mode === 'login'
                                ? 'Enter your credentials to access your account'
                                : 'Create your account to start managing inventory'}
                        </p>
                    </div>

                    {mode === 'login' ? (
                        <form onSubmit={handleLoginSubmit} className="auth-form">
                            <Input
                                type="text"
                                name="login_id"
                                label="Login ID"
                                placeholder="Enter your login ID"
                                value={loginData.login_id}
                                onChange={handleLoginChange}
                                error={loginErrors.login_id}
                                leftIcon={<AtSign size={18} />}
                                fullWidth
                            />

                            <Input
                                type="password"
                                name="password"
                                label="Password"
                                placeholder="Enter your password"
                                value={loginData.password}
                                onChange={handleLoginChange}
                                error={loginErrors.password}
                                leftIcon={<Lock size={18} />}
                                fullWidth
                            />

                            <div className="form-options">
                                <label className="checkbox-label">
                                    <input type="checkbox" />
                                    <span>Remember me</span>
                                </label>
                                <a href="/forgot-password" className="forgot-link">
                                    Forgot password?
                                </a>
                            </div>

                            <Button
                                type="submit"
                                variant="primary"
                                size="large"
                                fullWidth
                                isLoading={isLoading}
                                icon={<ArrowRight size={18} />}
                                iconPosition="right"
                            >
                                Sign in
                            </Button>
                        </form>
                    ) : (
                        <form onSubmit={handleSignupSubmit} className="auth-form">
                            <Input
                                type="text"
                                name="login_id"
                                label="Login ID"
                                placeholder="unique_username"
                                value={signupData.login_id}
                                onChange={handleSignupChange}
                                error={signupErrors.login_id}
                                leftIcon={<AtSign size={18} />}
                                fullWidth
                            />

                            <Input
                                type="text"
                                name="name"
                                label="Full Name"
                                placeholder="John Doe"
                                value={signupData.name}
                                onChange={handleSignupChange}
                                error={signupErrors.name}
                                leftIcon={<UserIcon size={18} />}
                                fullWidth
                            />

                            <Input
                                type="email"
                                name="email"
                                label="Email"
                                placeholder="name@company.com"
                                value={signupData.email}
                                onChange={handleSignupChange}
                                error={signupErrors.email}
                                leftIcon={<Mail size={18} />}
                                fullWidth
                            />

                            <Input
                                type="tel"
                                name="mobile"
                                label="Mobile Number"
                                placeholder="Enter 10-digit number"
                                value={signupData.mobile}
                                onChange={handleSignupChange}
                                error={signupErrors.mobile}
                                leftIcon={<Phone size={18} />}
                                fullWidth
                            />

                            <div className="input-wrapper input-full-width">
                                <label htmlFor="role" className="input-label">Role</label>
                                <select
                                    id="role"
                                    name="role"
                                    value={signupData.role}
                                    onChange={handleSignupChange}
                                    className="select-input"
                                >
                                    <option value="warehouse_staff">Warehouse Staff</option>
                                    <option value="inventory_manager">Inventory Manager</option>
                                </select>
                            </div>

                            <div className="form-row">
                                <Input
                                    type="password"
                                    name="password"
                                    label="Password"
                                    placeholder="Min 6 characters"
                                    value={signupData.password}
                                    onChange={handleSignupChange}
                                    error={signupErrors.password}
                                    leftIcon={<Lock size={18} />}
                                    fullWidth
                                />

                                <Input
                                    type="password"
                                    name="confirmPassword"
                                    label="Confirm"
                                    placeholder="Repeat password"
                                    value={signupData.confirmPassword}
                                    onChange={handleSignupChange}
                                    error={signupErrors.confirmPassword}
                                    leftIcon={<Lock size={18} />}
                                    fullWidth
                                />
                            </div>

                            <Button
                                type="submit"
                                variant="primary"
                                size="large"
                                fullWidth
                                isLoading={isLoading}
                                icon={<ArrowRight size={18} />}
                                iconPosition="right"
                            >
                                Create account
                            </Button>
                        </form>
                    )}

                    <div className="auth-switch">
                        <span>
                            {mode === 'login' ? "Don't have an account?" : "Already have an account?"}
                        </span>
                        <button
                            type="button"
                            className="switch-btn"
                            onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                        >
                            {mode === 'login' ? 'Sign up' : 'Sign in'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

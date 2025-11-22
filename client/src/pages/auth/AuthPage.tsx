import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, Phone, BarChart2, Package, Zap } from 'lucide-react';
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

    // Login form state
    const [loginData, setLoginData] = useState({
        email: '',
        mobile: '',
        password: ''
    });
    const [loginErrors, setLoginErrors] = useState<Record<string, string>>({});

    // Signup form state
    const [signupData, setSignupData] = useState({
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

        if (!loginData.email) {
            errors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(loginData.email)) {
            errors.email = 'Email is invalid';
        }

        if (!loginData.password) {
            errors.password = 'Password is required';
        } else if (loginData.password.length < 6) {
            errors.password = 'Password must be at least 6 characters';
        }

        setLoginErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const validateSignup = () => {
        const errors: Record<string, string> = {};

        if (!signupData.name) {
            errors.name = 'Name is required';
        }

        if (!signupData.email) {
            errors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(signupData.email)) {
            errors.email = 'Email is invalid';
        }

        if (!signupData.mobile) {
            errors.mobile = 'Mobile number is required';
        } else if (!/^[0-9]{10}$/.test(signupData.mobile)) {
            errors.mobile = 'Mobile number must be 10 digits';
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
            await login(loginData.email, loginData.password, loginData.mobile);
            navigate('/dashboard');
        } catch (error) {
            setLoginErrors({ password: 'Invalid credentials' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSignupSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateSignup()) return;

        setIsLoading(true);
        try {
            await signup(signupData.name, signupData.email, signupData.password, signupData.role, signupData.mobile);
            navigate('/dashboard');
        } catch (error) {
            setSignupErrors({ email: 'Signup failed. Please try again.' });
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
            {/* Left Side - Brand & Background */}
            <div className="auth-left">
                <div className="auth-background-overlay"></div>
                <div className="auth-brand-content">
                    <div className="logo-container">
                        <h1 className="brand-logo">StockMaster</h1>
                        <p className="brand-tagline">Inventory Management System</p>
                    </div>
                    <div className="brand-features">
                        <div className="feature-item">
                            <BarChart2 className="feature-icon" />
                            <p>Real-time Analytics</p>
                        </div>
                        <div className="feature-item">
                            <Package className="feature-icon" />
                            <p>Smart Inventory Tracking</p>
                        </div>
                        <div className="feature-item">
                            <Zap className="feature-icon" />
                            <p>Seamless Operations</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Auth Form */}
            <div className="auth-right">
                <div className="auth-form-container">
                    <div className="auth-header">
                        <h2>{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
                        <p>
                            {mode === 'login'
                                ? 'Sign in to your account to continue'
                                : 'Join us to manage your inventory efficiently'}
                        </p>
                    </div>

                    {mode === 'login' ? (
                        <form onSubmit={handleLoginSubmit} className="auth-form">
                            <Input
                                type="email"
                                name="email"
                                label="Email Address"
                                placeholder="Enter your email"
                                value={loginData.email}
                                onChange={handleLoginChange}
                                error={loginErrors.email}
                                leftIcon={<Mail />}
                                fullWidth
                            />

                            <Input
                                type="tel"
                                name="mobile"
                                label="Mobile Number (Optional)"
                                placeholder="Enter your mobile number"
                                value={loginData.mobile}
                                onChange={handleLoginChange}
                                error={loginErrors.mobile}
                                leftIcon={<Phone />}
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
                                leftIcon={<Lock />}
                                fullWidth
                            />

                            <div className="forgot-password-link">
                                <a href="/forgot-password">Forgot password?</a>
                            </div>

                            <Button
                                type="submit"
                                variant="auth"
                                size="large"
                                fullWidth
                                isLoading={isLoading}
                            >
                                Sign In
                            </Button>
                        </form>
                    ) : (
                        <form onSubmit={handleSignupSubmit} className="auth-form">
                            <Input
                                type="text"
                                name="name"
                                label="Full Name"
                                placeholder="Enter your full name"
                                value={signupData.name}
                                onChange={handleSignupChange}
                                error={signupErrors.name}
                                leftIcon={<UserIcon />}
                                fullWidth
                            />

                            <Input
                                type="email"
                                name="email"
                                label="Email Address"
                                placeholder="Enter your email"
                                value={signupData.email}
                                onChange={handleSignupChange}
                                error={signupErrors.email}
                                leftIcon={<Mail />}
                                fullWidth
                            />

                            <Input
                                type="tel"
                                name="mobile"
                                label="Mobile Number"
                                placeholder="Enter your mobile number"
                                value={signupData.mobile}
                                onChange={handleSignupChange}
                                error={signupErrors.mobile}
                                leftIcon={<Phone />}
                                fullWidth
                            />

                            <div className="input-wrapper input-full-width">
                                <label htmlFor="role" className="input-label">Role</label>
                                <select
                                    id="role"
                                    name="role"
                                    value={signupData.role}
                                    onChange={handleSignupChange}
                                    className="input"
                                >
                                    <option value="warehouse_staff">Warehouse Staff</option>
                                    <option value="inventory_manager">Inventory Manager</option>
                                </select>
                            </div>

                            <Input
                                type="password"
                                name="password"
                                label="Password"
                                placeholder="Create a password"
                                value={signupData.password}
                                onChange={handleSignupChange}
                                error={signupErrors.password}
                                leftIcon={<Lock />}
                                fullWidth
                            />

                            <Input
                                type="password"
                                name="confirmPassword"
                                label="Confirm Password"
                                placeholder="Confirm your password"
                                value={signupData.confirmPassword}
                                onChange={handleSignupChange}
                                error={signupErrors.confirmPassword}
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
                                Create Account
                            </Button>
                        </form>
                    )}

                    <div className="auth-divider">
                        <span>{mode === 'login' ? "Don't have an account?" : "Already have an account?"}</span>
                    </div>

                    <Button
                        variant="auth-secondary"
                        size="large"
                        fullWidth
                        onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                    >
                        {mode === 'login' ? 'Create Account' : 'Sign In'}
                    </Button>
                </div>
            </div>
        </div>
    );
};

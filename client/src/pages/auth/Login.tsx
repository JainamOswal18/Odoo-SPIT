import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import './Auth.css';

export const Login: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const [formData, setFormData] = useState({
        email: '',
        mobile: '',
        password: ''
    });
    const [errors, setErrors] = useState<{ email?: string; mobile?: string; password?: string }>({});
    const [isLoading, setIsLoading] = useState(false);

    const validateForm = () => {
        const newErrors: typeof errors = {};

        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsLoading(true);
        try {
            await login(formData.email, formData.password, formData.mobile);
            navigate('/dashboard');
        } catch (error) {
            setErrors({ password: 'Invalid credentials' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name as keyof typeof errors]) {
            setErrors(prev => ({ ...prev, [name]: undefined }));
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
                        <h2>Welcome Back</h2>
                        <p>Sign in to your account to continue</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        <Input
                            type="email"
                            name="email"
                            label="Email Address"
                            placeholder="Enter your email"
                            value={formData.email}
                            onChange={handleChange}
                            error={errors.email}
                            leftIcon={<Mail />}
                            fullWidth
                        />

                        <Input
                            type="tel"
                            name="mobile"
                            label="Mobile Number (Optional)"
                            placeholder="Enter your mobile number"
                            value={formData.mobile}
                            onChange={handleChange}
                            error={errors.mobile}
                            leftIcon={<Phone />}
                            fullWidth
                        />

                        <Input
                            type="password"
                            name="password"
                            label="Password"
                            placeholder="Enter your password"
                            value={formData.password}
                            onChange={handleChange}
                            error={errors.password}
                            leftIcon={<Lock />}
                            fullWidth
                        />

                        <div className="auth-form-footer">
                            <Link to="/forgot-password" className="auth-link">
                                Forgot password?
                            </Link>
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

                    <div className="auth-divider">
                        <span>Don't have an account?</span>
                    </div>

                    <Link to="/signup">
                        <Button variant="auth-secondary" size="large" fullWidth>
                            Create Account
                        </Button>
                    </Link>
                </Card>
            </div>
        </div>
    );
};

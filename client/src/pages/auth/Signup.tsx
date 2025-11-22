import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import './Auth.css';

export const Signup: React.FC = () => {
    const navigate = useNavigate();
    const { signup } = useAuth();
    const [formData, setFormData] = useState({
        login_id: '',
        name: '',
        email: '',
        mobile: '',
        password: '',
        confirmPassword: '',
        role: 'warehouse_staff'
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.login_id) {
            newErrors.login_id = 'Login ID is required';
        }

        if (!formData.name) {
            newErrors.name = 'Name is required';
        }

        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Email is invalid';
        }

        if (!formData.mobile) {
            newErrors.mobile = 'Mobile number is required';
        } else if (!/^[0-9]{10}$/.test(formData.mobile)) {
            newErrors.mobile = 'Mobile number must be 10 digits';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsLoading(true);
        try {
            await signup(formData.login_id, formData.name, formData.email, formData.password, formData.mobile, formData.role);
            navigate('/dashboard');
        } catch (error) {
            setErrors({ email: 'Signup failed. Please try again.' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            const newErrors = { ...errors };
            delete newErrors[name];
            setErrors(newErrors);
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
                        <h2>Create Account</h2>
                        <p>Join us to manage your inventory efficiently</p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        <Input
                            type="text"
                            name="name"
                            label="Full Name"
                            placeholder="Enter your full name"
                            value={formData.name}
                            onChange={handleChange}
                            error={errors.name}
                            leftIcon={<UserIcon />}
                            fullWidth
                        />

                        <Input
                            type="text"
                            name="login_id"
                            label="Login ID"
                            placeholder="Choose a unique login ID"
                            value={formData.login_id}
                            onChange={handleChange}
                            error={errors.login_id}
                            leftIcon={<UserIcon />}
                            fullWidth
                        />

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
                            label="Mobile Number"
                            placeholder="Enter your mobile number"
                            value={formData.mobile}
                            onChange={handleChange}
                            error={errors.mobile}
                            leftIcon={<Phone />}
                            fullWidth
                        />

                        <div className="input-wrapper input-full-width">
                            <label htmlFor="role" className="input-label">Role</label>
                            <select
                                id="role"
                                name="role"
                                value={formData.role}
                                onChange={handleChange}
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
                            value={formData.password}
                            onChange={handleChange}
                            error={errors.password}
                            leftIcon={<Lock />}
                            fullWidth
                        />

                        <Input
                            type="password"
                            name="confirmPassword"
                            label="Confirm Password"
                            placeholder="Confirm your password"
                            value={formData.confirmPassword}
                            onChange={handleChange}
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
                            Create Account
                        </Button>
                    </form>

                    <div className="auth-divider">
                        <span>Already have an account?</span>
                    </div>

                    <Link to="/login">
                        <Button variant="auth-secondary" size="large" fullWidth>
                            Sign In
                        </Button>
                    </Link>
                </Card>
            </div>
        </div>
    );
};

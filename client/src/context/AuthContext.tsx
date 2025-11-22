import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';
import type { User, AuthState } from '../types/types';

interface AuthContextType extends AuthState {
    login: (login_id: string, password: string) => Promise<void>;
    signup: (login_id: string, name: string, email: string, password: string, mobile?: string, role?: string) => Promise<void>;
    logout: () => void;
    resetPassword: (email: string) => Promise<{ otp?: string }>;
    verifyOTP: (email: string, otp: string) => Promise<void>;
    updatePassword: (email: string, otp: string, newPassword: string) => Promise<void>;
    updateProfile: (data: { name?: string; mobile?: string }) => Promise<void>;
    changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [authState, setAuthState] = useState<AuthState>({
        user: null,
        isAuthenticated: false,
        isLoading: true
    });

    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');
            if (token) {
                try {
                    const response = await authAPI.getMe();
                    const userData = response.data;
                    const user: User = {
                        id: String(userData.id),
                        login_id: userData.login_id,
                        name: userData.name,
                        email: userData.email,
                        mobile: userData.mobile,
                        role: userData.role,
                        createdAt: userData.created_at
                    };
                    setAuthState({
                        user,
                        isAuthenticated: true,
                        isLoading: false
                    });
                } catch (error) {
                    // Token invalid, clear it
                    localStorage.removeItem('token');
                    setAuthState({
                        user: null,
                        isAuthenticated: false,
                        isLoading: false
                    });
                }
            } else {
                setAuthState(prev => ({ ...prev, isLoading: false }));
            }
        };
        checkAuth();
    }, []);

    const login = async (login_id: string, password: string) => {
        setAuthState(prev => ({ ...prev, isLoading: true }));

        try {
            const response = await authAPI.login(login_id, password);
            const { token, user: userData } = response.data;

            localStorage.setItem('token', token);

            const user: User = {
                id: String(userData.id),
                login_id: userData.login_id,
                name: userData.name,
                email: userData.email,
                mobile: userData.mobile,
                role: userData.role,
                createdAt: userData.created_at
            };

            setAuthState({
                user,
                isAuthenticated: true,
                isLoading: false
            });
        } catch (error: any) {
            setAuthState(prev => ({ ...prev, isLoading: false }));
            throw new Error(error.message || 'Login failed');
        }
    };

    const signup = async (login_id: string, name: string, email: string, password: string, mobile?: string, role?: string) => {
        setAuthState(prev => ({ ...prev, isLoading: true }));

        try {
            const response = await authAPI.register(login_id, email, password, name, mobile, role);
            const { token, user: userData } = response.data;

            localStorage.setItem('token', token);

            const user: User = {
                id: String(userData.id),
                login_id: userData.login_id,
                name: userData.name,
                email: userData.email,
                mobile: userData.mobile,
                role: userData.role,
                createdAt: userData.created_at
            };

            setAuthState({
                user,
                isAuthenticated: true,
                isLoading: false
            });
        } catch (error: any) {
            setAuthState(prev => ({ ...prev, isLoading: false }));
            throw new Error(error.message || 'Signup failed');
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setAuthState({
            user: null,
            isAuthenticated: false,
            isLoading: false
        });
    };

    const resetPassword = async (email: string) => {
        try {
            const response = await authAPI.requestOTP(email);
            // In development, the API might return the OTP for testing
            return { otp: response.data?.otp };
        } catch (error: any) {
            throw new Error(error.message || 'Failed to send OTP');
        }
    };

    const verifyOTP = async (email: string, otp: string) => {
        try {
            await authAPI.verifyOTP(email, otp);
        } catch (error: any) {
            throw new Error(error.message || 'Invalid OTP');
        }
    };

    const updatePassword = async (email: string, otp: string, newPassword: string) => {
        try {
            await authAPI.resetPassword(email, otp, newPassword);
        } catch (error: any) {
            throw new Error(error.message || 'Failed to update password');
        }
    };

    const updateProfile = async (data: { name?: string; mobile?: string }) => {
        try {
            const response = await authAPI.updateProfile(data);
            const userData = response.data;
            const user: User = {
                id: String(userData.id),
                login_id: userData.login_id,
                name: userData.name,
                email: userData.email,
                mobile: userData.mobile,
                role: userData.role,
                createdAt: userData.created_at
            };
            setAuthState(prev => ({
                ...prev,
                user
            }));
        } catch (error: any) {
            throw new Error(error.message || 'Failed to update profile');
        }
    };

    const changePassword = async (currentPassword: string, newPassword: string) => {
        try {
            await authAPI.changePassword(currentPassword, newPassword);
        } catch (error: any) {
            throw new Error(error.message || 'Failed to change password');
        }
    };

    return (
        <AuthContext.Provider
            value={{
                ...authState,
                login,
                signup,
                logout,
                resetPassword,
                verifyOTP,
                updatePassword,
                updateProfile,
                changePassword
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

import React, { createContext, useContext, useState, useEffect } from 'react';
import type { User, AuthState } from '../types/types';

interface AuthContextType extends AuthState {
    login: (email: string, password: string, mobile?: string) => Promise<void>;
    signup: (name: string, email: string, password: string, role: string, mobile?: string) => Promise<void>;
    logout: () => void;
    resetPassword: (email: string, mobile?: string) => Promise<void>;
    verifyOTP: (email: string, otp: string) => Promise<void>;
    updatePassword: (email: string, newPassword: string) => Promise<void>;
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
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setAuthState({
                user: JSON.parse(storedUser),
                isAuthenticated: true,
                isLoading: false
            });
        } else {
            setAuthState(prev => ({ ...prev, isLoading: false }));
        }
    }, []);

    const login = async (email: string, password: string, mobile?: string) => {
        setAuthState(prev => ({ ...prev, isLoading: true }));

        try {
            await new Promise(resolve => setTimeout(resolve, 1000));

            const mockUser: User = {
                id: '1',
                name: 'John Doe',
                email: email,
                mobile: mobile,
                role: 'inventory_manager',
                avatar: undefined,
                createdAt: new Date().toISOString()
            };

            localStorage.setItem('user', JSON.stringify(mockUser));
            setAuthState({
                user: mockUser,
                isAuthenticated: true,
                isLoading: false
            });
        } catch (error) {
            setAuthState(prev => ({ ...prev, isLoading: false }));
            throw new Error('Login failed');
        }
    };

    const signup = async (name: string, email: string, password: string, role: string, mobile?: string) => {
        setAuthState(prev => ({ ...prev, isLoading: true }));

        try {
            await new Promise(resolve => setTimeout(resolve, 1000));

            const mockUser: User = {
                id: Math.random().toString(36).substr(2, 9),
                name,
                email,
                mobile,
                role: role as User['role'],
                createdAt: new Date().toISOString()
            };

            localStorage.setItem('user', JSON.stringify(mockUser));
            setAuthState({
                user: mockUser,
                isAuthenticated: true,
                isLoading: false
            });
        } catch (error) {
            setAuthState(prev => ({ ...prev, isLoading: false }));
            throw new Error('Signup failed');
        }
    };

    const logout = () => {
        localStorage.removeItem('user');
        setAuthState({
            user: null,
            isAuthenticated: false,
            isLoading: false
        });
    };

    const resetPassword = async (email: string, mobile?: string) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log('Password reset sent to:', email || mobile);
    };

    const verifyOTP = async (email: string, otp: string) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        if (otp !== '123456') {
            throw new Error('Invalid OTP');
        }
    };

    const updatePassword = async (email: string, newPassword: string) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log('Password updated for:', email);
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
                updatePassword
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

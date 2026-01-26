/**
 * AuthProvider.tsx
 * 
 * Central authentication context provider for the application.
 * Manages user state, access tokens (stored in memory for security),
 * and provides login/register/logout functionality.
 * 
 * Key Security Features:
 * - Access tokens stored in React state (memory), not localStorage
 * - Refresh tokens handled via httpOnly cookies (automatic by browser)
 * - Axios interceptors handle automatic token refresh on 401 errors
 */

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import api, { setupAuthInterceptors } from '../services/api';

// User data structure matching backend response
interface User {
    userId: string;
    userName: string;
    email: string;
    lastLogin?: string;
}

// Shape of the authentication context
interface AuthContextType {
    user: User | null;
    accessToken: string | null;
    loading: boolean;
    setLoading: React.Dispatch<React.SetStateAction<boolean>>; // Exposed for external loading control
    login: (email: string, password: string) => Promise<{ success: boolean; msg?: string }>;
    register: (
        name: string,
        email: string,
        password: string,
        confirmPassword: string,
    ) => Promise<{ success: boolean; msg?: string }>;
    logout: () => Promise<{ success: boolean; msg?: string }>; // Returns result for UI feedback
    getAccessToken: () => string | null;
    setAccessToken: (token: string) => void;
}

// Create context with undefined default (will throw if used outside provider)
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    // Core auth state
    const [user, setUser] = useState<User | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    
    // Use ref to always have access to latest token in interceptors
    const accessTokenRef = useRef<string | null>(null);
    
    // Keep ref in sync with state
    useEffect(() => {
        accessTokenRef.current = accessToken;
    }, [accessToken]);

    // Getter uses ref to avoid stale closure in interceptors
    const getAccessToken = useCallback(() => accessTokenRef.current, []);

    /**
     * Logout Handler
     * - Calls backend to invalidate refresh token
     * - Clears local state regardless of API result
     * - Returns success status for UI feedback
     */
    const handleLogout = useCallback(async (): Promise<{ success: boolean; msg?: string }> => {
        try {
            await api.post('/auth/logout');
            return { success: true, msg: 'Logged out successfully' };
        } catch (err) {
            console.error('Logout error', err);
            return { success: false, msg: 'Logout failed on server, but cleared locally' };
        } finally {
            // Always clear local state, even if API call fails
            setUser(null);
            setAccessToken(null);
        }
    }, []);

    /**
     * Initialize auth interceptors and check for existing session
     * Runs once on mount
     */
    useEffect(() => {
        // Setup axios interceptors with our auth handlers
        setupAuthInterceptors(getAccessToken, setAccessToken, handleLogout);

        /**
         * Check if user has valid session on app load
         * Uses the /me endpoint which requires valid access token
         * If 401, interceptor will try to refresh using httpOnly cookie
         */
        const checkAuth = async () => {
            try {
                const res = await api.get('/auth/me');
                if (res.data.success) {
                    setUser(res.data.userData);
                }
            } catch (error) {
                // Silent fail - user will remain logged out
                console.log('User not authenticated');
            } finally {
                setLoading(false);
            }
        };

        checkAuth();
    }, [getAccessToken, handleLogout]);

    /**
     * Login Handler
     * - Sends credentials to backend
     * - On success, stores user and access token in state
     * - Refresh token is automatically stored as httpOnly cookie by browser
     */
    const login = async (email: string, password: string) => {
        try {
            const res = await api.post('/auth/login', { email, password });
            if (res.data.success) {
                setUser(res.data.userData);
                setAccessToken(res.data.accessToken);
                return { success: true };
            }
            return { success: false, msg: res.data.msg };
        } catch (error: any) {
            return { success: false, msg: error.response?.data?.msg || 'Login failed' };
        }
    };

    /**
     * Register Handler
     * - Creates new user account
     * - Auto-logs in on successful registration
     */
    const register = async (name: string, email: string, password: string, confirmPassword: string) => {
        try {
            const res = await api.post('/auth/register', { userName: name, email, password, confirmPassword });
            if (res.data.success) {
                setUser(res.data.userData);
                setAccessToken(res.data.accessToken);
                return { success: true };
            }
            return { success: false, msg: res.data.msg };
        } catch (error: any) {
            return { success: false, msg: error.response?.data?.msg || 'Registration failed' };
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                accessToken,
                loading,
                setLoading,
                login,
                register,
                logout: handleLogout,
                getAccessToken,
                setAccessToken,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

/**
 * Custom hook to access auth context
 * Throws error if used outside of AuthProvider
 */
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthProvider;

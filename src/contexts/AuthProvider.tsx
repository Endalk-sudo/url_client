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
 * - Auth state persistence flag in localStorage for better UX
 *
 * ============================================================================
 * FEATURE 1: AUTH STATE PERSISTENCE
 * ============================================================================
 *
 * WHY: When the page reloads, we need to check if the user was previously
 * authenticated. Without this, the app shows "logged out" state until the
 * refresh-token API responds, causing a flash of unauthenticated content.
 *
 * SECURITY NOTE: We only store a BOOLEAN flag ('true'/'false'), NOT the actual
 * tokens. Tokens remain in memory only. This flag just tells us whether to
 * show a "restoring session" UI while we validate the session.
 *
 * FLOW:
 * 1. User logs in → we set 'snaplink_auth' = 'true' in localStorage
 * 2. User reloads page → we read 'snaplink_auth' and show loading state
 * 3. We call /auth/refresh-token to validate the httpOnly cookie
 * 4. If valid → user stays logged in
 * 5. If invalid → we clear the flag and show logged-out state
 */

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import api, { setupAuthInterceptors, isTokenExpired } from '../services/api';

// Key for localStorage - using app-specific prefix to avoid collisions
const AUTH_STORAGE_KEY = 'snaplink_auth';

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
    isRestoringSession: boolean; // FEATURE 1: True when we're checking for existing session
    setLoading: React.Dispatch<React.SetStateAction<boolean>>;
    login: (email: string, password: string) => Promise<{ success: boolean; msg?: string }>;
    register: (
        name: string,
        email: string,
        password: string,
        confirmPassword: string,
    ) => Promise<{ success: boolean; msg?: string }>;
    logout: () => Promise<{ success: boolean; msg?: string }>;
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

    // FEATURE 1: Track if we're restoring a previous session
    // This is set to true ONLY if localStorage indicates user was previously logged in
    const [isRestoringSession, setIsRestoringSession] = useState(() => {
        // Check localStorage on initial render
        // This prevents the "flash of unauthenticated content"
        if (typeof window !== 'undefined') {
            return localStorage.getItem(AUTH_STORAGE_KEY) === 'true';
        }
        return false;
    });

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
     * - FEATURE 1: Also clears the auth persistence flag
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
            // FEATURE 1: Clear the persistence flag so next reload knows user is logged out
            localStorage.removeItem(AUTH_STORAGE_KEY);
            setIsRestoringSession(false);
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
         * Uses the /refresh-token endpoint which:
         * 1. Validates the httpOnly refresh cookie
         * 2. Returns a NEW access token
         * 3. Returns the user's data
         */
        const checkAuth = async () => {
            try {
                // Add timeout to prevent long waits - if refresh takes > 3s, proceed as unauthenticated
                const refreshPromise = api.post('/auth/refresh-token');
                const timeoutPromise = new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Auth check timeout')), 3000),
                );

                const res = (await Promise.race([refreshPromise, timeoutPromise])) as {
                    data: { success: boolean; accessToken: string; userData: User };
                };

                if (res.data.success) {
                    setAccessToken(res.data.accessToken);
                    setUser(res.data.userData);
                    // FEATURE 1: Mark user as authenticated in localStorage
                    // This ensures next page reload will show "restoring session" UI
                    localStorage.setItem(AUTH_STORAGE_KEY, 'true');
                }
            } catch {
                // Silent fail - user will remain logged out
                console.log('No existing session found or auth check timed out');
                // FEATURE 1: Clear the flag since session restoration failed
                localStorage.removeItem(AUTH_STORAGE_KEY);
            } finally {
                setLoading(false);
                // FEATURE 1: We're done restoring session
                setIsRestoringSession(false);
            }
        };

        checkAuth();
    }, [getAccessToken, handleLogout]);

    /**
     * Login Handler
     * - Sends credentials to backend
     * - On success, stores user and access token in state
     * - FEATURE 1: Sets auth persistence flag
     * - Refresh token is automatically stored as httpOnly cookie by browser
     */
    const login = async (email: string, password: string) => {
        try {
            const res = await api.post('/auth/login', { email, password });
            if (res.data.success) {
                setUser(res.data.userData);
                setAccessToken(res.data.accessToken);
                // FEATURE 1: Mark as authenticated for persistence
                localStorage.setItem(AUTH_STORAGE_KEY, 'true');
                return { success: true };
            }
            return { success: false, msg: res.data.msg };
        } catch (error) {
            const err = error as { response?: { data?: { msg?: string } } };
            return { success: false, msg: err.response?.data?.msg || 'Login failed' };
        }
    };

    /**
     * Register Handler
     * - Creates new user account
     * - Auto-logs in on successful registration
     * - FEATURE 1: Sets auth persistence flag
     */
    const register = async (name: string, email: string, password: string, confirmPassword: string) => {
        try {
            const res = await api.post('/auth/register', { userName: name, email, password, confirmPassword });
            if (res.data.success) {
                setUser(res.data.userData);
                setAccessToken(res.data.accessToken);
                // FEATURE 1: Mark as authenticated for persistence
                localStorage.setItem(AUTH_STORAGE_KEY, 'true');
                return { success: true };
            }
            return { success: false, msg: res.data.msg };
        } catch (error) {
            const err = error as { response?: { data?: { msg?: string } } };
            return { success: false, msg: err.response?.data?.msg || 'Registration failed' };
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                accessToken,
                loading,
                isRestoringSession, // FEATURE 1: Expose this for UI to show "restoring..." state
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

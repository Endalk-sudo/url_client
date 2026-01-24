import React, { createContext, useState, useEffect, useRef, useContext } from 'react';
import api, { setupAuthInterceptors } from '../services/api';

interface AuthContextType {
    user: Record<string, any> | null;
    loading: boolean;
    setLoading: (loading: boolean) => void;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean }>;
    register: (
        userName: string,
        email: string,
        password: string,
        confirmPassword: string,
    ) => Promise<{ success: boolean }>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<Record<string, any> | null>(null);
    const [loading, setLoading] = useState(false);

    const accessTokenRef = useRef<string | null>(null);

    const updateAccessToken = (token: string | null) => {
        accessTokenRef.current = token;
    };

    // --- Actions ---
    const login = async (email: string, password: string) => {
        try {
            // Sends request -> Backend sets HttpOnly Cookie + returns User + Access Token
            const response = await api.post('/auth/login', { email, password });

            // const { user: userData, accessToken } = response.data;

            // setUser(userData);
            // updateAccessToken(accessToken);
            return response.data;
        } catch (error) {
            console.log('error', error);
            return { success: false };
        }
    };

    const register = async (userName: string, email: string, password: string, confirmPassword: string) => {
        try {
            const response = await api.post('/auth/register', {
                userName,
                email,
                password,
                confirmPassword,
            });

            const { userData, accessToken } = response.data;

            console.log(response.data);

            // setUser(userData);
            // updateAccessToken(accessToken);

            return { success: true };
        } catch (error) {
            console.log('error', error);
            return { success: false };
        }
    };

    const logout = async () => {
        try {
            // Call backend to clear the HttpOnly Cookie
            const response = await api.post('/auth/logout');
            return response.data;
        } catch (err) {
            // Even if API fails, we must clear local state
            console.error('Logout error', err);
        } finally {
            setUser(null);
            updateAccessToken(null);
        }
    };

    // --- Initialization ---
    useEffect(() => {
        let isMounted = true;

        // 1. Setup Interceptors (Tell Axios how to handle tokens)
        setupAuthInterceptors(
            () => accessTokenRef.current, // Getter
            (token: string) => {
                if (isMounted) updateAccessToken(token);
            }, // Setter
            () => {
                if (isMounted) logout();
            }, // Logout callback
        );

        // 2. Verify Session (Checks if the HttpOnly Cookie is still valid)
        const verifySession = async () => {
            setLoading(true);
            try {
                // If this succeeds, Backend sees the Cookie, validates it, and sends back Access Token
                const response = await api.get('/auth/me');

                if (isMounted) {
                    const { user: userData, accessToken } = response.data;
                    setUser(userData);
                    updateAccessToken(accessToken);
                }
            } catch (error) {
                console.log('error', error);
                // If 401/403, Cookie is invalid/expired. User stays null.
                if (isMounted) setUser(null);
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        verifySession();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, setLoading, isAuthenticated: !!user, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthProvider;

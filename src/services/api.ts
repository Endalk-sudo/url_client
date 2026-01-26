/**
 * api.ts
 * 
 * Axios instance configuration with authentication interceptors.
 * 
 * Key Features:
 * - Automatic Authorization header attachment for requests
 * - Automatic token refresh on 401 responses
 * - Handles httpOnly cookie for refresh tokens (browser automatic)
 * 
 * Flow on 401 Error:
 * 1. Intercept 401 response
 * 2. Call /auth/refresh-token (browser sends httpOnly cookie automatically)
 * 3. Get new access token from response
 * 4. Update access token in memory
 * 5. Retry original request with new token
 * 6. If refresh fails, logout user
 */

import axios from 'axios';

// Base API URL - points to our Express backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

/**
 * Create Axios instance with default config
 * withCredentials: true is REQUIRED for httpOnly cookies to be sent/received
 */
const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true, // Essential for cookie-based auth
    headers: {
        'Content-Type': 'application/json',
    },
});

// Flag to prevent multiple simultaneous refresh attempts
let isRefreshing = false;

// Queue of requests waiting for token refresh
let failedQueue: Array<{
    resolve: (value?: unknown) => void;
    reject: (reason?: unknown) => void;
}> = [];

/**
 * Process queued requests after token refresh
 * @param error - Error if refresh failed, null if successful
 */
const processQueue = (error: Error | null) => {
    failedQueue.forEach((prom) => {
        if (error) {
            prom.reject(error);
        } else {
            prom.resolve();
        }
    });
    failedQueue = [];
};

/**
 * Setup authentication interceptors
 * This function is called once from AuthProvider on mount
 * 
 * @param getAccessToken - Function to get current access token from React state
 * @param setAccessToken - Function to update access token in React state
 * @param logout - Function to logout user (clears state and redirects)
 */
export const setupAuthInterceptors = (
    getAccessToken: () => string | null,
    setAccessToken: (token: string) => void,
    logout: () => void
) => {
    // REQUEST INTERCEPTOR
    // Attaches access token to every outgoing request
    api.interceptors.request.use(
        (config) => {
            const token = getAccessToken();
            if (token) {
                config.headers['Authorization'] = `Bearer ${token}`;
            }
            return config;
        },
        (error) => Promise.reject(error),
    );

    // RESPONSE INTERCEPTOR
    // Handles 401 errors by attempting token refresh
    api.interceptors.response.use(
        // Success - pass through unchanged
        (response) => response,

        // Error handler
        async (error) => {
            const originalRequest = error.config;

            // Check if:
            // 1. Error is 401 (unauthorized)
            // 2. We haven't already tried to refresh for this request
            // 3. This isn't the refresh endpoint itself (prevent infinite loop)
            if (
                error.response?.status === 401 &&
                !originalRequest._retry &&
                !originalRequest.url?.includes('/auth/refresh-token')
            ) {
                // Handle multiple requests failing at the same time
                if (isRefreshing) {
                    // Queue this request to retry after refresh completes
                    return new Promise((resolve, reject) => {
                        failedQueue.push({ resolve, reject });
                    })
                        .then(() => {
                            // Refresh succeeded, retry with new token
                            originalRequest.headers['Authorization'] = `Bearer ${getAccessToken()}`;
                            return api(originalRequest);
                        })
                        .catch((err) => {
                            return Promise.reject(err);
                        });
                }

                originalRequest._retry = true;
                isRefreshing = true;

                try {
                    // Attempt to refresh the token
                    // Browser automatically sends httpOnly cookie
                    const refreshResponse = await api.post('/auth/refresh-token');

                    // Extract new access token
                    const newAccessToken = refreshResponse.data.accessToken;

                    // Update React state with new token
                    setAccessToken(newAccessToken);

                    // Process any queued requests
                    processQueue(null);

                    // Retry original request with new token
                    originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
                    return api(originalRequest);
                } catch (refreshError) {
                    // Refresh failed - token expired or invalid
                    processQueue(refreshError as Error);

                    // Force logout
                    logout();

                    return Promise.reject(refreshError);
                } finally {
                    isRefreshing = false;
                }
            }

            return Promise.reject(error);
        },
    );
};

export default api;
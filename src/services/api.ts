/**
 * api.ts
 *
 * Axios instance configuration with authentication interceptors.
 *
 * Key Features:
 * - Automatic Authorization header attachment for requests
 * - Automatic token refresh on 401 responses
 * - Handles httpOnly cookie for refresh tokens (browser automatic)
 * - Token expiry check to proactively refresh before expiration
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

/**
 * ============================================================================
 * FEATURE 2: TOKEN EXPIRY CHECK
 * ============================================================================
 *
 * WHY: JWT tokens have an expiration time (exp claim). If we send a request
 * with an already-expired token, the server will reject it with 401, and
 * we'll need to refresh. By checking expiry BEFORE sending, we can proactively
 * refresh and avoid the failed request.
 *
 * HOW: JWT tokens are base64-encoded JSON. We decode the payload and check
 * the 'exp' field against current time. We add a 30-second buffer to refresh
 * slightly before actual expiry.
 */

/**
 * Check if a JWT token is expired or about to expire
 * @param token - The JWT access token
 * @param bufferSeconds - Seconds before expiry to consider token expired (default: 30)
 * @returns true if token is expired or will expire within buffer
 */
export const isTokenExpired = (token: string | null, bufferSeconds = 30): boolean => {
    // If no token, consider it expired
    if (!token) return true;

    try {
        // JWT structure: header.payload.signature
        // We need the payload (middle part)
        const parts = token.split('.');
        if (parts.length !== 3) return true; // Invalid JWT format

        // Decode the base64 payload
        // atob() decodes base64 to string
        const payload = JSON.parse(atob(parts[1]));

        // 'exp' is in seconds since epoch, Date.now() is in milliseconds
        // We subtract buffer to refresh BEFORE token actually expires
        const expiryTimeMs = payload.exp * 1000;
        const currentTimeMs = Date.now();
        const bufferMs = bufferSeconds * 1000;

        // Token is expired if current time + buffer >= expiry time
        return currentTimeMs + bufferMs >= expiryTimeMs;
    } catch {
        // If decoding fails, consider token expired
        return true;
    }
};

/**
 * Decode JWT token to get payload data
 * @param token - The JWT access token
 * @returns Decoded payload or null if invalid
 */
export const decodeToken = (token: string | null): { exp?: number; userId?: string; [key: string]: unknown } | null => {
    if (!token) return null;

    try {
        const parts = token.split('.');
        if (parts.length !== 3) return null;
        return JSON.parse(atob(parts[1]));
    } catch {
        return null;
    }
};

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
    // FEATURE 2: Also checks token expiry before sending
    api.interceptors.request.use(
        async (config) => {
            const token = getAccessToken();

            // If we have a token and it's expired (or about to expire), refresh it first
            // This prevents sending requests that we know will fail with 401
            if (token && isTokenExpired(token, 30)) {
                console.log('Token expired or about to expire, refreshing...');

                // If not already refreshing, trigger a refresh
                if (!isRefreshing) {
                    isRefreshing = true;
                    try {
                        const response = await axios.post(
                            `${API_BASE_URL}/auth/refresh-token`,
                            {},
                            { withCredentials: true }
                        );
                        const newToken = response.data.accessToken;
                        setAccessToken(newToken);
                        processQueue(null); // Notify queued requests
                    } catch (refreshError) {
                        processQueue(refreshError as Error);
                        logout();
                        return Promise.reject(refreshError);
                    } finally {
                        isRefreshing = false;
                    }
                } else {
                    // Wait for the ongoing refresh to complete
                    await new Promise((resolve, reject) => {
                        failedQueue.push({ resolve, reject });
                    });
                }

                // Use the new token
                const newToken = getAccessToken();
                if (newToken) {
                    config.headers['Authorization'] = `Bearer ${newToken}`;
                }
            } else if (token) {
                // Token is valid, use it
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
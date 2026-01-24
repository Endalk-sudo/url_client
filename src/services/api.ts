import axios from 'axios';

// 1. Create Axios Instance
// withCredentials: true is REQUIRED for HttpOnly cookies
const api = axios.create({
    baseURL: "http://localhost:3000/api/",
    withCredentials: true,
});

// 2. Interceptor Setup
// We pass dependencies (Callbacks) to keep this file decoupled from React Context
export const setupAuthInterceptors = (
    getAccessToken: () => string | null,
    setAccessToken: (token: string) => void,
    logout: () => void
) => {
    // REQUEST INTERCEPTOR
    // Adds the Access Token (from React memory) to the header.
    // The Refresh Token (HttpOnly) is added automatically by the browser.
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
    // Handles the token rotation flow.
    api.interceptors.response.use(
        (response) => response,
        async (error) => {
            const originalRequest = error.config;

            // If 401 (Unauthorized) and not a retry request
            if (
                error.response?.status === 401 &&
                !originalRequest._retry &&
                !originalRequest.url?.includes('/auth/refresh-token')
            ) {
                originalRequest._retry = true;

                try {
                    // 1. Call refresh endpoint.
                    // The browser AUTOMATICALLY attaches the HttpOnly Cookie here.
                    const refreshResponse = await api.post('/auth/refresh-token');

                    // 2. Backend returns: { accessToken: "..." } AND sets a NEW HttpOnly Cookie
                    const newAccessToken = refreshResponse.data.accessToken;

                    // 3. Update React's memory of the Access Token
                    setAccessToken(newAccessToken);

                    // 4. Retry the original failed request with the new token
                    originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
                    return api(originalRequest);
                } catch (refreshError) {
                    // Refresh failed (Cookie expired or invalid)
                    logout();
                    return Promise.reject(refreshError);
                }
            }

            return Promise.reject(error);
        },
    );
};

export default api;

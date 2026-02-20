import axios from 'axios';

// Create standardized axios instance
const instance = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/',
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Setup Interceptors
 * This is called in main.jsx to inject the store for state-dependent logic
 */
export const setupInterceptors = (store) => {
    // Request Interceptor: Attach Auth Token
    instance.interceptors.request.use(
        (config) => {
            const token = store.getState().auth.user?.token;
            if (token) {
                config.headers['Authorization'] = `Bearer ${token}`;
            }
            return config;
        },
        (error) => Promise.reject(error)
    );

    // Response Interceptor: Global Error & Auth Handling
    instance.interceptors.response.use(
        (response) => {
            // Return full response since all services extract .data themselves
            return response;
        },
        async (error) => {
            const originalRequest = error.config;

            // Handle Unauthorized (Session Expired)
            if (error.response?.status === 401 && !originalRequest._retry) {
                localStorage.removeItem('user');
                // Optional: Dispatch a global logout to clear Redux state
                // store.dispatch({ type: 'auth/logout' }); 
                window.location.href = '/login?expired=true';
            }

            // Extract standardized error message from backend (AppError format)
            const message = error.response?.data?.message || 'A network error occurred';
            const fields = error.response?.data?.fields || null;

            return Promise.reject({ message, fields, status: error.response?.status });
        }
    );
};

export default instance;

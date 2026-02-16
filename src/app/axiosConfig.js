import axios from 'axios';

const instance = axios.create({
    baseURL: 'http://localhost:5000/api/',
});

export const setupInterceptors = (store) => {
    instance.interceptors.request.use(
        (config) => {
            const token = store.getState().auth.user?.token;
            if (token) {
                config.headers['Authorization'] = `Bearer ${token}`;
            }
            return config;
        },
        (error) => {
            return Promise.reject(error);
        }
    );

    instance.interceptors.response.use(
        (response) => {
            return response;
        },
        async (error) => {
            if (error.response && error.response.status === 401) {
                // Dispatch logout action
                // We need to import logout from authSlice, but circular dependency issue might arise
                // So checking if we can dispatch simply
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
            return Promise.reject(error);
        }
    );
};

export default instance;

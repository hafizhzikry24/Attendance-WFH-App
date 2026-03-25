import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { LoginResponse, Attendance } from '../types';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:3000';

export const UPLOADS_URL = `${API_BASE}/uploads`;

const api: AxiosInstance = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('token');
    if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Add response interceptor to handle deleted accounts
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Clear localStorage and redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('employee');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const authAPI = {
    login: (email: string, password: string) =>
        api.post<LoginResponse>('/auth/login', { email, password }),
};

export const attendanceAPI = {
    create: (formData: FormData) =>
        api.post<Attendance>('/attendances', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    checkout: (formData: FormData) =>
        api.post<Attendance>('/attendances/checkout', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
        }),
    getMyAttendances: () => api.get<any>('/attendances/my'),
    getShiftStatus: () => api.get<any>('/attendances/shift-status'),
};

export default api;

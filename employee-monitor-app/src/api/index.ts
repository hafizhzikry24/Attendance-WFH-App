import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { LoginResponse, ApiResponseDto, PaginatedResponseDto } from '../types';
import { Employee, CreateEmployeeDto} from '../types/employee';
import { Attendance } from '../types/attendance';

const API_BASE = process.env.REACT_APP_API_URL;
export const UPLOADS_URL = `${API_BASE}/uploads`;

const api: AxiosInstance = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('hr_token');
    if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Add response interceptor to handle deleted accounts
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Clear localStorage and redirect to login
            localStorage.removeItem('hr_token');
            localStorage.removeItem('hr_user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const authAPI = {
    login: (email: string, password: string) =>
        api.post<LoginResponse>('/auth/hr/login', { email, password }),
    register: (dto: any) =>
        api.post('/auth/hr/register', dto),
};

export default api;

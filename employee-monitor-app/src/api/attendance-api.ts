import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { PaginatedResponseDto } from '../types';
import { Attendance } from '../types/attendance';

const API_BASE = process.env.REACT_APP_API_URL;
export const UPLOADS_URL = `${API_BASE}/uploads`;

const api: AxiosInstance = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('hr_token');
    if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export const attendancesAPI = {
    getAll: (params?: any) => api.get<PaginatedResponseDto<Attendance>>('/attendances', { params }),
};

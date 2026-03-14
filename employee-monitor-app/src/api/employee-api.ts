import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { ApiResponseDto, PaginatedResponseDto } from '../types';
import { Employee, CreateEmployeeDto} from '../types/employee';

const API_BASE = process.env.REACT_APP_API_URL;
export const UPLOADS_URL = `${API_BASE}/uploads`;

const api: AxiosInstance = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('hr_token');
    if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export const employeesAPI = {
    getAll: (params?: { page?: number; limit?: number; search?: string; department?: string; position?: string }) => 
        api.get<PaginatedResponseDto<Employee>>('/employees', { params }),
    getById: (id: number) => api.get<ApiResponseDto<Employee>>(`/employees/${id}`),
    create: (dto: CreateEmployeeDto) => api.post<ApiResponseDto<Employee>>('/employees', dto),
    update: (id: number, dto: Partial<CreateEmployeeDto>) => api.put<ApiResponseDto<Employee>>(`/employees/${id}`, dto),
    remove: (id: number) => api.delete<ApiResponseDto>(`/employees/${id}`),
};

import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { ApiResponseDto, PaginatedResponseDto } from '../types';
import { 
    AttendanceShift, 
    CreateAttendanceShiftDto, 
    UpdateAttendanceShiftDto,
    AssignEmployeeShiftDto,
    ShiftAttendanceEmployee
} from '../types/attendance-shift';
import { Employee } from '../types/employee';

const API_BASE = process.env.REACT_APP_API_URL;

const api: AxiosInstance = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('hr_token');
    if (token && config.headers) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export const attendanceShiftsAPI = {
    getAll: (params?: { page?: number; limit?: number; search?: string }) => 
        api.get<PaginatedResponseDto<AttendanceShift>>('/attendance-shifts', { params }),
    getById: (id: number) => 
        api.get<ApiResponseDto<AttendanceShift>>(`/attendance-shifts/${id}`),
    create: (dto: CreateAttendanceShiftDto) => 
        api.post<ApiResponseDto<AttendanceShift>>('/attendance-shifts', dto),
    update: (id: number, dto: UpdateAttendanceShiftDto) => 
        api.patch<ApiResponseDto<AttendanceShift>>(`/attendance-shifts/${id}`, dto),
    remove: (id: number) => 
        api.delete<ApiResponseDto>(`/attendance-shifts/${id}`),
    assignEmployees: (id: number, dto: AssignEmployeeShiftDto) => 
        api.post<ApiResponseDto<ShiftAttendanceEmployee[]>>(`/attendance-shifts/${id}/assign-employees`, dto),
    removeEmployeeFromShift: (shiftId: number, employeeId: number) => 
        api.delete<ApiResponseDto>(`/attendance-shifts/${shiftId}/employees/${employeeId}`),
    getEmployeesByShift: (id: number) => 
        api.get<ApiResponseDto<Employee[]>>(`/attendance-shifts/${id}/employees`),
    getShiftByEmployee: (employeeId: number) => 
        api.get<ApiResponseDto<AttendanceShift | null>>(`/attendance-shifts/employee/${employeeId}`),
};

import { Shift } from './shift';

export interface Employee {
    id: number;
    name: string;
    email: string;
    phone?: string;
    department?: string;
    position?: string;
    created_at: string;
}

export interface Attendance {
    id: number;
    employee_id: number;
    employee: Employee;
    shift?: Shift;
    check_in_time: string;
    check_out_time: string | null;
    latitude: number | null;
    longitude: number | null;
    address: string | null;
    photo_path: string | null;
    notes: string | null;
    check_out_photo_path: string | null;
    check_out_notes: string | null;
    check_out_address: string | null;
    status: string;
    created_at: string;
}

export interface LoginResponse {
    success: boolean;
    message: string;
    data: {
        access_token: string;
        employee: Employee;
    };
}

export interface ApiError {
    message: string | string[];
    statusCode: number;
}

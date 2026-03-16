
import { Employee } from "./employee";

export interface Attendance {
    id: number;
    employee_id: number;
    employee: Employee;
    check_in_time: string;
    photo_path: string | null;
    notes: string | null;
    status: string;
    created_at: string;
}
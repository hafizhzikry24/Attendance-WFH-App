
import { Employee } from "./employee";
import { Shift } from "./shift";

export interface Attendance {
    id: number;
    employee_id: number;
    employee: Employee;
    shift?: Shift;
    check_in_time: string;
    photo_path: string | null;
    notes: string | null;
    address: string | null;
    check_out_time: string | null;
    check_out_photo_path: string | null;
    check_out_notes: string | null;
    check_out_address: string | null;
    status: string;
    created_at: string;
}
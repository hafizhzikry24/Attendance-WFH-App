export interface AttendanceShift {
    id: number;
    name: string;
    check_in_time: string;
    check_out_time: string;
    start_date: string;
    end_date: string;
    created_at: string;
    updated_at: string;
    deleted_at?: string;
    shiftAttendanceEmployees?: ShiftAttendanceEmployee[];
}

export interface ShiftAttendanceEmployee {
    id: number;
    attendance_shift_id: number;
    employee_id: number;
    created_at: string;
    updated_at: string;
    deleted_at?: string;
    attendanceShift?: AttendanceShift;
    employee?: {
        id: number;
        name: string;
        email: string;
        phone?: string;
        department?: string;
        position?: string;
    };
}

export interface CreateAttendanceShiftDto {
    name: string;
    check_in_time: string;
    check_out_time: string;
    start_date: string;
    end_date: string;
}

export interface UpdateAttendanceShiftDto extends Partial<CreateAttendanceShiftDto> {}

export interface AssignEmployeeShiftDto {
    employee_ids: number[];
}

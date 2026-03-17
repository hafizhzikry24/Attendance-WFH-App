export interface Shift {
    id: number;
    name: string;
    check_in_time: string;
    check_out_time: string;
    start_date: string;
    end_date: string;
    created_at: string;
}

export interface ShiftStatus {
    hasShift: boolean;
    shift?: {
        name: string;
        check_in_time: string;
        check_out_time: string;
        start_date: string;
        end_date: string;
    };
    message: string;
    canCheckIn: boolean;
    canCheckOut: boolean;
    alreadyCheckedIn?: boolean;
    alreadyCheckedOut?: boolean;
}

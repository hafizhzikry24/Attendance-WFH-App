export interface Employee {
    id: number;
    name: string;
    email: string;
    phone?: string;
    department?: string;
    position?: string;
    created_at: string;
}

export interface CreateEmployeeDto {
    name: string;
    email: string;
    password: string;
    phone?: string;
    department?: string;
    position?: string;
}
import { User } from "./user";

export interface LoginResponse {
    access_token: string;
    employee: User;
}

export interface ApiResponseDto<T = any> {
    success: boolean;
    message: string;
    data?: T;
    error?: string;
    statusCode?: number;
}

export interface PaginatedResponseDto<T = any> extends ApiResponseDto<{
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}> {}

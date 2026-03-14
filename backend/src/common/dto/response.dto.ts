export class ApiResponseDto<T = any> {
    success: boolean;
    message: string;
    data?: T;
    error?: string;
    statusCode?: number;
}

export interface PaginatedDataDto<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export class PaginatedResponseDto<T = any> extends ApiResponseDto<PaginatedDataDto<T>> {
}

/**
 * Create a success response
 * @param data - Response data
 * @param message - Response message
 * @returns Success response
 */
export const createSuccessResponse = <T>(data: T, message: string = 'Operation successful'): ApiResponseDto<T> => ({
    success: true,
    message,
    data,
});

/**
 * Create an error response
 * @param message - Error message
 * @param statusCode - HTTP status code
 * @returns Error response
 */
export const createErrorResponse = (message: string, statusCode: number = 500): ApiResponseDto => ({
    success: false,
    message,
    error: message,
    statusCode,
});

/**
 * Create a validation error response (422)
 * @param message - Validation error message
 * @returns Validation error response
 */
export const createValidationErrorResponse = (message: string = 'Validation failed'): ApiResponseDto => ({
    success: false,
    message,
    error: message,
    statusCode: 422,
});

/**
 * Create a paginated response
 * @param items - Response items
 * @param total - Total items
 * @param page - Current page
 * @param limit - Items per page
 * @param message - Response message
 * @returns Paginated response
 */
export const createPaginatedResponse = <T>(
    items: T[],
    total: number,
    page: number,
    limit: number,
    message: string = 'Data retrieved successfully'
): PaginatedResponseDto<T> => ({
    success: true,
    message,
    data: {
        items,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
    },
});

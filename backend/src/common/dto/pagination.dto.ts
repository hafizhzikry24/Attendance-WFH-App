import { IsOptional, IsString, IsInt, Min, Max } from 'class-validator';

export class PaginationDto {
    @IsOptional()
    @IsInt()
    @Min(1)
    page?: number = 1;

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(100)
    limit?: number = 10;
}

export class SearchDto extends PaginationDto {
    @IsOptional()
    @IsString()
    search?: string;
}

export class EmployeeSearchDto extends SearchDto {
    @IsOptional()
    @IsString()
    department?: string;

    @IsOptional()
    @IsString()
    position?: string;
}

import { IsOptional, IsString, IsDateString } from 'class-validator';

/**
 * Data transfer object for creating attendance record
 */
export class CreateAttendanceDto {
    @IsDateString()
    check_in_time: string;

    @IsString()
    @IsOptional()
    notes?: string;

    @IsString()
    @IsOptional()
    status?: string;
}

import { IsOptional, IsString, IsDateString } from 'class-validator';

/**
 * Data transfer object for creating attendance record
 */
export class CreateAttendanceDto {
    @IsDateString()
    check_in_time: string;

    @IsOptional()
    latitude?: number;

    @IsOptional()
    longitude?: number;

    @IsOptional()
    is_check_out?: boolean;

    @IsString()
    @IsOptional()
    notes?: string;

    @IsString()
    @IsOptional()
    status?: string;

    @IsOptional()
    check_out_latitude?: number;

    @IsOptional()
    check_out_longitude?: number;

    @IsString()
    @IsOptional()
    check_out_notes?: string;
}

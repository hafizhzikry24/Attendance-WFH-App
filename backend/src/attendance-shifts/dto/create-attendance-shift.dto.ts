import { IsString, IsNotEmpty, IsDateString, Matches, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAttendanceShiftDto {
    @ApiProperty({ description: 'Name of the attendance shift', example: 'Morning Shift' })
    @IsString()
    @IsNotEmpty()
    name: string;

    @ApiProperty({ 
        description: 'Check in time in HH:MM format', 
        example: '09:00',
        pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
    })
    @IsString()
    @IsNotEmpty()
    @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'Check in time must be in HH:MM format (24-hour)'
    })
    check_in_time: string;

    @ApiProperty({ 
        description: 'Check out time in HH:MM format', 
        example: '17:00',
        pattern: '^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$'
    })
    @IsString()
    @IsNotEmpty()
    @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, {
        message: 'Check out time must be in HH:MM format (24-hour)'
    })
    check_out_time: string;

    @ApiProperty({ 
        description: 'Start date of the shift', 
        example: '2024-01-01',
        type: String
    })
    @IsDateString()
    @IsNotEmpty()
    start_date: string;

    @ApiProperty({ 
        description: 'End date of the shift', 
        example: '2024-12-31',
        type: String
    })
    @IsDateString()
    @IsNotEmpty()
    end_date: string;
}

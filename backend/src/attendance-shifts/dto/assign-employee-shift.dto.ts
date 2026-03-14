import { IsArray, IsNumber, ValidateNested, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class AssignEmployeeShiftDto {
    @ApiProperty({ description: 'Array of employee IDs to assign to this shift', example: [1, 2, 3] })
    @IsArray()
    @IsNumber({}, { each: true })
    @IsNotEmpty({ each: true })
    employee_ids: number[];
}

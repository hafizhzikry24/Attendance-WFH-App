import { PartialType } from '@nestjs/mapped-types';
import { CreateAttendanceShiftDto } from './create-attendance-shift.dto';

export class UpdateAttendanceShiftDto extends PartialType(CreateAttendanceShiftDto) {}

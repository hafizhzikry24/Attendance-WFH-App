import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Attendance } from './attendance.entity';
import { ShiftAttendanceEmployee } from '../attendance-shifts/shift-attendance-employee.entity';
import { AttendanceShift } from '../attendance-shifts/attendance-shift.entity';
import { AttendancesService } from './attendances.service';
import { AttendancesController } from './attendances.controller';

@Module({
    imports: [TypeOrmModule.forFeature([Attendance, ShiftAttendanceEmployee, AttendanceShift])],
    providers: [AttendancesService],
    controllers: [AttendancesController],
})
export class AttendancesModule { }

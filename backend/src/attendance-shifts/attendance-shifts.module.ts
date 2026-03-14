import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AttendanceShiftsService } from './attendance-shifts.service';
import { AttendanceShiftsController } from './attendance-shifts.controller';
import { AttendanceShift } from './attendance-shift.entity';
import { ShiftAttendanceEmployee } from './shift-attendance-employee.entity';
import { Employee } from '../employees/employee.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([AttendanceShift, ShiftAttendanceEmployee, Employee])
  ],
  controllers: [AttendanceShiftsController],
  providers: [AttendanceShiftsService],
  exports: [AttendanceShiftsService],
})
export class AttendanceShiftsModule {}

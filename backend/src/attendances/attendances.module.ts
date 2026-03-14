import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Attendance } from './attendance.entity';
import { AttendancesService } from './attendances.service';
import { AttendancesController } from './attendances.controller';

@Module({
    imports: [TypeOrmModule.forFeature([Attendance])],
    providers: [AttendancesService],
    controllers: [AttendancesController],
})
export class AttendancesModule { }

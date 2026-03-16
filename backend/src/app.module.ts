import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { Employee } from './employees/employee.entity';
import { Attendance } from './attendances/attendance.entity';
import { User } from './users/user.entity';
import { AttendanceShift } from './attendance-shifts/attendance-shift.entity';
import { ShiftAttendanceEmployee } from './attendance-shifts/shift-attendance-employee.entity';
import { EmployeesModule } from './employees/employees.module';
import { AttendancesModule } from './attendances/attendances.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AttendanceShiftsModule } from './attendance-shifts/attendance-shifts.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 3306),
        username: config.get<string>('DB_USERNAME', 'root'),
        password: config.get<string>('DB_PASSWORD', ''),
        database: config.get<string>('DB_NAME', 'attendance-wfh-app'),
        entities: [User, Employee, Attendance, AttendanceShift, ShiftAttendanceEmployee],
        synchronize: true,
        charset: 'utf8mb4',
      }),
      inject: [ConfigService],
    }),
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    UsersModule,
    EmployeesModule,
    AttendancesModule,
    AuthModule,
    AttendanceShiftsModule,
  ],
})
export class AppModule { }

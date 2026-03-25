import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { EmployeesModule } from '../employees/employees.module';
import { UsersModule } from '../users/users.module';
import { Employee } from '../employees/employee.entity';
import { User } from '../users/user.entity';

@Module({
    imports: [
        EmployeesModule,
        UsersModule,
        PassportModule,
        JwtModule.registerAsync({
            imports: [ConfigModule],
            useFactory: async (config: ConfigService) => ({
                secret: config.get<string>('JWT_SECRET'),
                signOptions: { expiresIn: config.get<number>('JWT_EXPIRES_IN', 86400) },
            }),
            inject: [ConfigService],
        }),
        TypeOrmModule.forFeature([Employee, User]),
    ],
    providers: [AuthService, JwtStrategy],
    controllers: [AuthController],
    exports: [AuthService],
})
export class AuthModule { }

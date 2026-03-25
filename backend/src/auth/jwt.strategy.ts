import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from '../employees/employee.entity';
import { User } from '../users/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(
        configService: ConfigService,
        @InjectRepository(Employee)
        private readonly employeeRepository: Repository<Employee>,
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: (configService.get<string>('JWT_SECRET') ?? 'fallback-secret') as string,
        });
    }

    async validate(payload: any) {
        // Check if user exists in employees table (for regular employees)
        const employee = await this.employeeRepository.findOne({ 
            where: { id: payload.sub, email: payload.email } 
        });
        
        if (employee) {
            return { sub: payload.sub, email: payload.email, type: 'employee' };
        }
        
        // Check if user exists in users table (for HR users)
        const user = await this.userRepository.findOne({ 
            where: { id: payload.sub, email: payload.email } 
        });
        
        if (user) {
            return { sub: payload.sub, email: payload.email, type: 'hr' };
        }
        
        // User/employee not found in either table
        throw new UnauthorizedException('Account has been deleted');
    }
}

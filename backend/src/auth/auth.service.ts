import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { EmployeesService } from '../employees/employees.service';

@Injectable()
export class AuthService {
    constructor(
        private readonly employeesService: EmployeesService,
        private readonly jwtService: JwtService,
    ) { }

    /**
     * Validate user credentials
     * @param email The user email
     * @param password The user password
     * @returns The user if credentials are valid, throws UnauthorizedException otherwise
     */
    async validateUser(email: string, password: string): Promise<any> {
        const employee = await this.employeesService.findByEmail(email);
        if (!employee) throw new UnauthorizedException('Invalid credentials');
        const isMatch = await bcrypt.compare(password, employee.password);
        if (!isMatch) throw new UnauthorizedException('Invalid credentials');
        const { password: _, ...result } = employee;
        return result;
    }

    /**
     * Login user and generate JWT token
     * @param email The user email
     * @param password The user password
     * @returns JWT token and user data
     */
    async login(email: string, password: string) {
        const user = await this.validateUser(email, password);
        const payload = { sub: user.id, email: user.email };
        return {
            access_token: this.jwtService.sign(payload),
            employee: user, // Keep as employee for frontend compatibility
        };
    }
}

import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { EmployeesService } from '../employees/employees.service';
import { UsersService } from '../users/users.service';
import { IsEmail, IsString, Matches, MinLength } from 'class-validator';
import { createSuccessResponse, createErrorResponse } from '../common/dto/response.dto';
import { CreateEmployeeDto } from '../employees/dto/create-employee.dto';
import { CreateUserDto } from '../users/dto/create-user.dto';

class LoginDto {
    @IsEmail()
    email: string;

    @IsString()
    @MinLength(8, { message: 'Password must be at least 8 characters long' })
    @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
        message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number or special character',
    })
    password: string;
}

@Controller('auth')
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly employeesService: EmployeesService,
        private readonly usersService: UsersService,
    ) { }

    /**
     * Login user
     * @param dto Login credentials
     * @returns JWT token and user data
     */
    @Post('login')
    async login(@Body() dto: LoginDto) {
        try {
            const result = await this.authService.login(dto.email, dto.password);
            return createSuccessResponse(result, 'Login successful');
        } catch (error) {
            return createErrorResponse(error.message, 400);
        }
    }

    /**
     * HR Login - authenticates against users table (old format for employee monitor app)
     * @param dto Login credentials
     * @returns JWT token and user data in old format
     */
    @Post('hr/login')
    async hrLogin(@Body() dto: LoginDto) {
        try {
            const user = await this.usersService.findByEmail(dto.email);
            if (!user) throw new Error('Invalid credentials');
            
            const isMatch = await require('bcrypt').compare(dto.password, user.password);
            if (!isMatch) throw new Error('Invalid credentials');
            
            const { password: _, ...result } = user;
            const payload = { sub: result.id, email: result.email };
            const access_token = await this.authService['jwtService'].sign(payload);
            
            // Return old format for employee monitor app compatibility
            return {
                access_token,
                employee: result,
            };
        } catch (error) {
            return createErrorResponse(error.message, 400);
        }
    }

    /**
     * Register new user
     * @param dto Registration data
     * @returns Created user
     */
    @Post('register')
    async register(@Body() dto: CreateEmployeeDto) {
        try {
            const employee = await this.employeesService.create(dto);
            return createSuccessResponse(employee, 'Employee registered successfully');
        } catch (error) {
            return createErrorResponse(error.message, 400);
        }
    }

    /**
     * HR Register - creates HR user in users table
     * @param dto Registration data
     * @returns Created user
     */
    @Post('hr/register')
    async hrRegister(@Body() dto: CreateUserDto) {
        try {
            const user = await this.usersService.create(dto);
            return createSuccessResponse(user, 'HR user registered successfully');
        } catch (error) {
            return createErrorResponse(error.message, 400);
        }
    }
}

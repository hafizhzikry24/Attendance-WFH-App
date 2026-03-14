import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { IsEmail, IsString, Matches, MinLength } from 'class-validator';
import { createSuccessResponse, createErrorResponse } from '../common/dto/response.dto';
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
        private readonly usersService: UsersService,
    ) { }

    /**
     * Login user
     * @param dto Login credentials
     * @returns JWT token and user data
     */
    @Post('login')
    login(@Body() dto: LoginDto) {
        try {
            return this.authService.login(dto.email, dto.password);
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
    async register(@Body() dto: CreateUserDto) {
        try {
            const user = await this.usersService.create(dto);
            return createSuccessResponse(user, 'User registered successfully');
        } catch (error) {
            return createErrorResponse(error.message, 400);
        }
    }
}

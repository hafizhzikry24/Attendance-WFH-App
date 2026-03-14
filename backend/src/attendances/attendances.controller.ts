import {
    Controller, Get, Post, Delete, Body, Param, UseGuards,
    UseInterceptors, UploadedFile, Request, Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { AttendancesService } from './attendances.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SearchDto } from '../common/dto/pagination.dto';
import { createSuccessResponse, createErrorResponse, createPaginatedResponse } from '../common/dto/response.dto';

@Controller('attendances')
@UseGuards(JwtAuthGuard)
export class AttendancesController {
    constructor(private readonly attendancesService: AttendancesService) { }

    /**
     * Get all attendance records
     * @param searchDto Search parameters
     * @returns All attendance records
     */
    @Get()
    async findAll(@Query() searchDto: SearchDto) {
        try {
            const result = await this.attendancesService.findAll(searchDto);
            return result;
        } catch (error) {
            return createErrorResponse(error.message || 'Failed to retrieve attendance records');
        }
    }

}

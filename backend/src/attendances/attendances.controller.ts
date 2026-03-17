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
     * Create a new attendance record
     * @param dto - Create attendance DTO
     * @param photo - Optional photo file
     * @param req - Request object with user info
     * @returns Created attendance record
     */
    @Post()
    @UseInterceptors(
        FileInterceptor('photo', {
            storage: diskStorage({
                destination: './uploads',
                filename: (req, file, cb) => {
                    const uniqueName = `${uuidv4()}${extname(file.originalname)}`;
                    cb(null, uniqueName);
                },
            }),
            fileFilter: (req, file, cb) => {
                if (!file.originalname.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
                    return cb(new Error('Only image files are allowed'), false);
                }
                cb(null, true);
            },
            limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
        }),
    )
    async create(
        @Body() body: any,
        @UploadedFile() photo: Express.Multer.File,
        @Request() req,
    ) {
        try {
            const photoPath = photo ? photo.filename : undefined;
            
            // Manually parse FormData fields
            const dto: CreateAttendanceDto = {
                check_in_time: body.check_in_time,
                latitude: body.latitude ? parseFloat(body.latitude) : undefined,
                longitude: body.longitude ? parseFloat(body.longitude) : undefined,
                check_out_latitude: body.check_out_latitude ? parseFloat(body.check_out_latitude) : undefined,
                check_out_longitude: body.check_out_longitude ? parseFloat(body.check_out_longitude) : undefined,
                check_out_notes: body.check_out_notes || '',
                is_check_out: body.is_check_out === 'true',
                notes: body.notes || '',
                status: body.status || 'WFH',
            };

            // Handle checkout photo if provided in FormData
            let checkOutPhotoPath = undefined;
            if (body.check_out_photo) {
                checkOutPhotoPath = body.check_out_photo;
            }
                        
            const attendance = await this.attendancesService.create(dto, req.user.sub, photoPath, checkOutPhotoPath);
            return createSuccessResponse(attendance, 'Attendance record created successfully');
        } catch (error) {
            return createErrorResponse(error.message || 'Failed to create attendance record');
        }
    }

    /**
     * Checkout with photo upload
     * @param body - Checkout data
     * @param photo - Optional checkout photo file
     * @param req - Request object with user info
     * @returns Updated attendance record
     */
    @Post('checkout')
    @UseInterceptors(
        FileInterceptor('photo', {
            storage: diskStorage({
                destination: './uploads',
                filename: (req, file, cb) => {
                    const uniqueName = `${uuidv4()}${extname(file.originalname)}`;
                    cb(null, uniqueName);
                },
            }),
            fileFilter: (req, file, cb) => {
                if (!file.originalname.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
                    return cb(new Error('Only image files are allowed'), false);
                }
                cb(null, true);
            },
            limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
        }),
    )
    async checkout(
        @Body() body: any,
        @UploadedFile() photo: Express.Multer.File,
        @Request() req,
    ) {
        try {
            const photoPath = photo ? photo.filename : undefined;
            
            // Manually parse FormData fields for checkout
            const dto: CreateAttendanceDto = {
                check_in_time: new Date().toISOString(),
                check_out_latitude: body.check_out_latitude ? parseFloat(body.check_out_latitude) : undefined,
                check_out_longitude: body.check_out_longitude ? parseFloat(body.check_out_longitude) : undefined,
                check_out_notes: body.check_out_notes || '',
                is_check_out: true,
                notes: body.notes || '',
                status: body.status || 'WFH',
            };
                        
            const attendance = await this.attendancesService.create(dto, req.user.sub, undefined, photoPath);
            return createSuccessResponse(attendance, 'Checkout successful');
        } catch (error) {
            return createErrorResponse(error.message || 'Failed to checkout');
        }
    }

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

    /**
     * Get employee's current shift status
     * @param req - Request object with user info
     * @returns Employee shift status information
     */
    @Get('shift-status')
    async getShiftStatus(@Request() req) {
        try {
            const shiftStatus = await this.attendancesService.getEmployeeShiftStatus(req.user.sub);
            return createSuccessResponse(shiftStatus, 'Shift status retrieved successfully');
        } catch (error) {
            return createErrorResponse(error.message || 'Failed to retrieve shift status');
        }
    }

    /**
     * Get attendance records for current user
     * @param req - Request object with user info
     * @returns Attendance records for current user
     */
    @Get('my')
    async findMyAttendances(@Request() req) {
        try {
            const attendances = await this.attendancesService.findByEmployee(req.user.sub);
            return createSuccessResponse(attendances, 'Your attendance records retrieved successfully');
        } catch (error) {
            return createErrorResponse(error.message || 'Failed to retrieve your attendance records');
        }
    }

    /**
     * Get attendance record by ID
     * @param id - Attendance record ID
     * @returns Attendance record
     */
    @Get(':id')
    async findOne(@Param('id') id: number) {
        try {
            const attendance = await this.attendancesService.findOne(id);
            return createSuccessResponse(attendance, 'Attendance record retrieved successfully');
        } catch (error) {
            return createErrorResponse(error.message || 'Failed to retrieve attendance record', 404);
        }
    }

    /**
     * Delete attendance record
     * @param id - Attendance record ID
     * @returns Deleted attendance record
     */
    @Delete(':id')
    async remove(@Param('id') id: number) {
        try {
            await this.attendancesService.remove(id);
            return createSuccessResponse({ message: 'Attendance record deleted successfully' }, 'Attendance record deleted successfully');
        } catch (error) {
            return createErrorResponse(error.message || 'Failed to delete attendance record', 404);
        }
    }
}

import { 
    Controller, 
    Get, 
    Post, 
    Body, 
    Patch, 
    Param, 
    Delete, 
    HttpCode, 
    HttpStatus,
    ParseIntPipe,
    ValidationPipe,
    Query
} from '@nestjs/common';
import { AttendanceShiftsService } from './attendance-shifts.service';
import { CreateAttendanceShiftDto } from './dto/create-attendance-shift.dto';
import { UpdateAttendanceShiftDto } from './dto/update-attendance-shift.dto';
import { AssignEmployeeShiftDto } from './dto/assign-employee-shift.dto';
import { createSuccessResponse, createErrorResponse, createPaginatedResponse } from '../common/dto/response.dto';

@Controller('attendance-shifts')
export class AttendanceShiftsController {
    constructor(private readonly attendanceShiftsService: AttendanceShiftsService) {}

    @Post()
    async create(@Body(ValidationPipe) createAttendanceShiftDto: CreateAttendanceShiftDto) {
        try {
            const shift = await this.attendanceShiftsService.create(createAttendanceShiftDto);
            return createSuccessResponse(shift, 'Attendance shift created successfully');
        } catch (error) {
            return createErrorResponse(error.message, 400);
        }
    }

    @Get()
    async findAll(
        @Query('page') page?: string,
        @Query('limit') limit?: string,
        @Query('search') search?: string
    ) {
        try {
            const result = await this.attendanceShiftsService.findAll({
                page: page ? parseInt(page) : 1,
                limit: limit ? parseInt(limit) : 10,
                search
            });
            return createPaginatedResponse(
                result.items,
                result.total,
                result.page,
                result.limit,
                'Attendance shifts retrieved successfully'
            );
        } catch (error) {
            return createErrorResponse(error.message, 500);
        }
    }

    @Get(':id')
    async findOne(@Param('id', ParseIntPipe) id: number) {
        try {
            const shift = await this.attendanceShiftsService.findOne(id);
            return createSuccessResponse(shift, 'Attendance shift retrieved successfully');
        } catch (error) {
            return createErrorResponse(error.message, 404);
        }
    }

    @Patch(':id')
    async update(
        @Param('id', ParseIntPipe) id: number, 
        @Body(ValidationPipe) updateAttendanceShiftDto: UpdateAttendanceShiftDto
    ) {
        try {
            const shift = await this.attendanceShiftsService.update(id, updateAttendanceShiftDto);
            return createSuccessResponse(shift, 'Attendance shift updated successfully');
        } catch (error) {
            return createErrorResponse(error.message, 400);
        }
    }

    @Delete(':id')
    async remove(@Param('id', ParseIntPipe) id: number) {
        try {
            await this.attendanceShiftsService.remove(id);
            return createSuccessResponse(null, 'Attendance shift deleted successfully');
        } catch (error) {
            return createErrorResponse(error.message, 400);
        }
    }

    @Post(':id/assign-employees')
    async assignEmployees(
        @Param('id', ParseIntPipe) id: number,
        @Body(ValidationPipe) assignEmployeeShiftDto: AssignEmployeeShiftDto
    ) {
        try {
            const assignments = await this.attendanceShiftsService.assignEmployeesToShift(id, assignEmployeeShiftDto);
            return createSuccessResponse(assignments, `${assignments.length} employees assigned to shift successfully`);
        } catch (error) {
            return createErrorResponse(error.message, 409); // 409 Conflict for assignment conflicts
        }
    }

    @Delete(':id/employees/:employeeId')
    @HttpCode(HttpStatus.NO_CONTENT)
    async removeEmployeeFromShift(
        @Param('id', ParseIntPipe) id: number,
        @Param('employeeId', ParseIntPipe) employeeId: number
    ) {
        try {
            await this.attendanceShiftsService.removeEmployeeFromShift(id, employeeId);
            return createSuccessResponse(null, 'Employee removed from shift successfully');
        } catch (error) {
            return createErrorResponse(error.message, 400);
        }
    }

    @Get(':id/employees')
    async getEmployeesByShift(@Param('id', ParseIntPipe) id: number) {
        try {
            const employees = await this.attendanceShiftsService.getEmployeesByShift(id);
            return createSuccessResponse(employees, 'Employees retrieved successfully');
        } catch (error) {
            return createErrorResponse(error.message, 500);
        }
    }

    @Get('employee/:employeeId')
    async getShiftByEmployee(@Param('employeeId', ParseIntPipe) employeeId: number) {
        try {
            const shift = await this.attendanceShiftsService.getShiftByEmployee(employeeId);
            return createSuccessResponse(shift, 'Shift retrieved successfully');
        } catch (error) {
            return createErrorResponse(error.message, 500);
        }
    }
}

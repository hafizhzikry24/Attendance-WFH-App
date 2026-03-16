import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
    Query,
} from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { EmployeeSearchDto } from '../common/dto/pagination.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { createSuccessResponse, createErrorResponse } from '../common/dto/response.dto';

@Controller('employees')
@UseGuards(JwtAuthGuard)
export class EmployeesController {
    constructor(private readonly employeesService: EmployeesService) { }

    @Get()
    findAll(@Query() searchDto: EmployeeSearchDto) {
        try {
            return this.employeesService.findAll(searchDto);
        } catch (error) {
            return createErrorResponse(error.message, 500);
        }
    }

    /**
     * Get employee by ID
     * @param id Employee ID
     * @returns Employee data
     */
    @Get(':id')
    async findOne(@Param('id') id: number) {
        try {
            const employee = await this.employeesService.findOne(id);
            return createSuccessResponse(employee, 'Employee retrieved successfully');
        } catch (error) {
            return createErrorResponse(error.message, 404);
        }
    }

    /**
     * Create new employee
     * @param dto Create employee data
     * @returns Created employee data
     */
    @Post()
    async create(@Body() dto: CreateEmployeeDto) {
        try {
            const employee = await this.employeesService.create(dto);
            return createSuccessResponse(employee, 'Employee created successfully');
        } catch (error) {
            return createErrorResponse(error.message, 400);
        }
    }

    /**
     * Update employee
     * @param id Employee ID
     * @param dto Update employee data
     * @returns Updated employee data
     */
    @Put(':id')
    async update(@Param('id') id: number, @Body() dto: UpdateEmployeeDto) {
        try {
            const employee = await this.employeesService.update(id, dto);
            return createSuccessResponse(employee, 'Employee updated successfully');
        } catch (error) {
            return createErrorResponse(error.message, 400);
        }
    }

    /**
     * Delete employee
     * @param id Employee ID
     * @returns Deletion result
     */
    @Delete(':id')
    async remove(@Param('id') id: number) {
        try {
            const result = await this.employeesService.remove(id);
            return createSuccessResponse(result, 'Employee deleted successfully');
        } catch (error) {
            return createErrorResponse(error.message, 400);
        }
    }
}

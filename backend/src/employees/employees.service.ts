import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Employee } from './employee.entity';
import { ShiftAttendanceEmployee } from '../attendance-shifts/shift-attendance-employee.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { EmployeeSearchDto } from '../common/dto/pagination.dto';
import { createPaginatedResponse, createSuccessResponse, createErrorResponse } from '../common/dto/response.dto';

@Injectable()
export class EmployeesService {
    constructor(
        @InjectRepository(Employee)
        private readonly employeesRepository: Repository<Employee>,
        @InjectRepository(ShiftAttendanceEmployee)
        private readonly shiftAttendanceEmployeeRepository: Repository<ShiftAttendanceEmployee>,
        private readonly dataSource: DataSource,
    ) { }

    /**
     * Get all employees with pagination and filtering
     * @param searchDto Search parameters
     * @returns Paginated list of employees
     */
    async findAll(searchDto?: EmployeeSearchDto): Promise<any> {
        const { page = 1, limit = 10, search, department, position } = searchDto || {};
        const skip = (page - 1) * limit;

        const where: any = {};

        if (search) {
            where.name = Like(`%${search}%`);
        }
        if (department) {
            where.department = Like(`%${department}%`);
        }
        if (position) {
            where.position = Like(`%${position}%`);
        }

        const [employees, total] = await Promise.all([
            this.employeesRepository.find({
                where,
                skip,
                take: limit,
                order: { created_at: 'DESC' },
            }),
            this.employeesRepository.count({ where }),
        ]);

        return createPaginatedResponse(employees.map(({ password, ...rest }) => rest), total, page, limit);
    }

    /**
     * Get employee by ID
     * @param id Employee ID
     * @returns Employee data
     */
    async findOne(id: number): Promise<Omit<Employee, 'password'>> {
        const employee = await this.employeesRepository.findOne({ where: { id } });
        if (!employee) throw new NotFoundException(`Employee #${id} not found`);
        const { password, ...rest } = employee;
        return rest as Omit<Employee, 'password'>;
    }

    /**
     * Find employee by email
     * @param email Employee email
     * @returns Employee data
     */
    async findByEmail(email: string): Promise<Employee | null> {
        return this.employeesRepository.findOne({ where: { email } });
    }

    /**
     * Create new employee
     * @param createEmployeeDto Create employee data
     * @returns Created employee data
     */
    async create(createEmployeeDto: CreateEmployeeDto): Promise<Omit<Employee, 'password'>> {
        const existing = await this.findByEmail(createEmployeeDto.email);
        if (existing) throw new ConflictException('Email already in use');

        const { password, ...rest } = createEmployeeDto;
        const hashedPassword = await bcrypt.hash(password, 10);
        const employee = this.employeesRepository.create({
            ...rest,
            password: hashedPassword,
        });
        const savedEmployee = await this.employeesRepository.save(employee);
        const { password: _, ...result } = savedEmployee;
        return result as Omit<Employee, 'password'>;
    }

    /**
     * Update employee
     * @param id Employee ID
     * @param dto Update employee data
     * @returns Updated employee data
     */
    async update(id: number, dto: UpdateEmployeeDto): Promise<Omit<Employee, 'password'>> {
        const employee = await this.employeesRepository.findOne({ where: { id } });
        if (!employee) throw new NotFoundException(`Employee #${id} not found`);

        if (dto.email && dto.email !== employee.email) {
            const existing = await this.findByEmail(dto.email);
            if (existing) throw new ConflictException('Email already in use');
        }

        if (dto.password) {
            dto.password = await bcrypt.hash(dto.password, 10);
        }

        await this.employeesRepository.update(id, dto);
        const updatedEmployee = await this.employeesRepository.findOne({ where: { id } });
        if (updatedEmployee) {
            const { password: _, ...result } = updatedEmployee;
            return result as Omit<Employee, 'password'>;
        }
        throw new NotFoundException(`Employee #${id} not found after update`);
    }

    /**
     * Delete employee
     * @param id Employee ID
     * @returns Deletion confirmation
     */
    async remove(id: number): Promise<{ message: string }> {
        const employee = await this.employeesRepository.findOne({ where: { id } });
        if (!employee) throw new NotFoundException(`Employee #${id} not found`);
        
        // Use transaction to prevent race conditions
        await this.dataSource.transaction(async manager => {
            // Remove all shift assignments for this employee first
            await manager.delete(ShiftAttendanceEmployee, {
                employee_id: id
            });
            
            // Then soft delete employee
            await manager.softRemove(employee);
        });
        
        return { message: `Employee #${id} deleted` };
    }
}

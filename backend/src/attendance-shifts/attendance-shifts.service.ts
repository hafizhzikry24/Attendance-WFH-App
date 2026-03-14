import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { AttendanceShift } from './attendance-shift.entity';
import { ShiftAttendanceEmployee } from './shift-attendance-employee.entity';
import { Employee } from '../employees/employee.entity';
import { CreateAttendanceShiftDto } from './dto/create-attendance-shift.dto';
import { UpdateAttendanceShiftDto } from './dto/update-attendance-shift.dto';
import { AssignEmployeeShiftDto } from './dto/assign-employee-shift.dto';
import { SearchDto } from '../common/dto/pagination.dto';
import { PaginatedDataDto } from '../common/dto/response.dto';

@Injectable()
export class AttendanceShiftsService {
    constructor(
        @InjectRepository(AttendanceShift)
        private attendanceShiftRepository: Repository<AttendanceShift>,
        @InjectRepository(ShiftAttendanceEmployee)
        private shiftAttendanceEmployeeRepository: Repository<ShiftAttendanceEmployee>,
        @InjectRepository(Employee)
        private employeeRepository: Repository<Employee>,
        private dataSource: DataSource,
    ) {}

    async create(createAttendanceShiftDto: CreateAttendanceShiftDto): Promise<AttendanceShift> {
        const attendanceShift = this.attendanceShiftRepository.create(createAttendanceShiftDto);
        return this.attendanceShiftRepository.save(attendanceShift);
    }

    async findAll(params: SearchDto): Promise<PaginatedDataDto<AttendanceShift>> {
        const { page = 1, limit = 10, search } = params;
        const skip = (page - 1) * limit;

        const queryBuilder = this.attendanceShiftRepository
            .createQueryBuilder('attendanceShift')
            .leftJoinAndSelect('attendanceShift.shiftAttendanceEmployees', 'shiftAttendanceEmployee')
            .leftJoinAndSelect('shiftAttendanceEmployee.employee', 'employee');

        if (search) {
            queryBuilder.where('LOWER(attendanceShift.name) LIKE LOWER(:search)', { search: `%${search}%` });
        }

        const [items, total] = await queryBuilder
            .skip(skip)
            .take(limit)
            .orderBy('attendanceShift.created_at', 'DESC')
            .getManyAndCount();

        return {
            items,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        };
    }

    async findOne(id: number): Promise<AttendanceShift> {
        const attendanceShift = await this.attendanceShiftRepository.findOne({
            where: { id },
            relations: ['shiftAttendanceEmployees', 'shiftAttendanceEmployees.employee'],
        });

        if (!attendanceShift) {
            throw new NotFoundException(`Attendance shift with ID ${id} not found`);
        }

        return attendanceShift;
    }

    async update(id: number, updateAttendanceShiftDto: UpdateAttendanceShiftDto): Promise<AttendanceShift> {
        await this.findOne(id);
        
        await this.attendanceShiftRepository.update(id, updateAttendanceShiftDto);
        return this.findOne(id);
    }

    async remove(id: number): Promise<void> {
        const attendanceShift = await this.findOne(id);
        
        // Use transaction to prevent race conditions
        await this.dataSource.transaction(async manager => {
            // Remove all employee assignments for this shift first
            await manager.softDelete(ShiftAttendanceEmployee, {
                attendance_shift_id: id
            });

            // Then soft delete shift
            await manager.softDelete(AttendanceShift, id);
        });
    }

    async assignEmployeesToShift(shiftId: number, assignEmployeeShiftDto: AssignEmployeeShiftDto): Promise<ShiftAttendanceEmployee[]> {
        const attendanceShift = await this.findOne(shiftId);
        const { employee_ids } = assignEmployeeShiftDto;

        // Validate that all employees exist
        const employees = await this.employeeRepository.findByIds(employee_ids);
        if (employees.length !== employee_ids.length) {
            const foundIds = employees.map(emp => emp.id);
            const missingIds = employee_ids.filter(id => !foundIds.includes(id));
            throw new NotFoundException(`Employees with IDs ${missingIds.join(', ')} not found`);
        }

        // Check if any employees are already assigned to other shifts
        const conflictEmployees: number[] = [];
        const conflictDetails: any[] = [];

        for (const employeeId of employee_ids) {
            const existingAssignment = await this.shiftAttendanceEmployeeRepository.findOne({
                where: { employee_id: employeeId },
                relations: ['attendanceShift'],
            });

            if (existingAssignment && existingAssignment.attendance_shift_id !== shiftId) {
                conflictEmployees.push(employeeId);
                conflictDetails.push({
                    employee_id: employeeId,
                    current_shift_id: existingAssignment.attendance_shift_id,
                    current_shift_name: existingAssignment.attendanceShift.name,
                });
            }
        }

        if (conflictEmployees.length > 0) {
            throw new ConflictException(
                `The following employees are already assigned to other shifts and cannot be assigned to multiple shifts:\n` +
                conflictDetails.map(detail => 
                    `is currently assigned to "${detail.current_shift_name}"`
                ).join('\n') +
                `\n\nTo reassign these employees, please first remove them from their current shift.`
            );
        }

        // Handle reassignment in a transaction
        const assignedEmployees: ShiftAttendanceEmployee[] = [];

        await this.dataSource.transaction(async manager => {
            // First, remove all existing assignments for this shift
            await manager.delete(ShiftAttendanceEmployee, {
                attendance_shift_id: shiftId
            });

            // Then, remove any existing assignments for these employees from other shifts
            await manager.delete(ShiftAttendanceEmployee, {
                employee_id: employee_ids
            });

            // Finally, create new assignments
            for (const employeeId of employee_ids) {
                const assignment = this.shiftAttendanceEmployeeRepository.create({
                    attendance_shift_id: shiftId,
                    employee_id: employeeId,
                });
                assignedEmployees.push(await manager.save(assignment));
            }
        });

        return assignedEmployees;
    }

    async removeEmployeeFromShift(shiftId: number, employeeId: number): Promise<void> {
        const assignment = await this.shiftAttendanceEmployeeRepository.findOne({
            where: { 
                attendance_shift_id: shiftId, 
                employee_id: employeeId 
            },
        });

        if (!assignment) {
            throw new NotFoundException(
                `Employee with ID ${employeeId} is not assigned to shift with ID ${shiftId}`
            );
        }

        await this.shiftAttendanceEmployeeRepository.softDelete(assignment.id);
    }

    async getEmployeesByShift(shiftId: number): Promise<Employee[]> {
        const assignments = await this.shiftAttendanceEmployeeRepository.find({
            where: { attendance_shift_id: shiftId },
            relations: ['employee'],
        });

        return assignments.map(assignment => assignment.employee);
    }

    async getShiftByEmployee(employeeId: number): Promise<AttendanceShift | null> {
        const assignment = await this.shiftAttendanceEmployeeRepository.findOne({
            where: { employee_id: employeeId },
            relations: ['attendanceShift'],
        });

        return assignment ? assignment.attendanceShift : null;
    }
}

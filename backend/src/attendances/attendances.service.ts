import { Injectable, NotFoundException, BadRequestException, ConflictException, InternalServerErrorException } from '@nestjs/common';
import axios from 'axios';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between } from 'typeorm';
import moment from 'moment';
import { Attendance } from './attendance.entity';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { SearchDto } from '../common/dto/pagination.dto';
import { createPaginatedResponse } from '../common/dto/response.dto';
import { Employee } from '../employees/employee.entity';
import { ShiftAttendanceEmployee } from '../attendance-shifts/shift-attendance-employee.entity';
import { AttendanceShift } from '../attendance-shifts/attendance-shift.entity';

@Injectable()
export class AttendancesService {
    constructor(
        @InjectRepository(Attendance)
        private readonly attendanceRepository: Repository<Attendance>,
        @InjectRepository(ShiftAttendanceEmployee)
        private readonly shiftAttendanceEmployeeRepository: Repository<ShiftAttendanceEmployee>,
        @InjectRepository(AttendanceShift)
        private readonly attendanceShiftRepository: Repository<AttendanceShift>,
    ) { }

    /**
     * Create a new attendance record with shift validation
     * @param dto - Create attendance DTO
     * @param employeeId - Employee ID
     * @param photoPath - Optional photo path for check-in
     * @param checkOutPhotoPath - Optional photo path for check-out
     * @returns Created attendance record
     */
    async create(dto: CreateAttendanceDto, employeeId: number, photoPath?: string, checkOutPhotoPath?: string): Promise<Attendance> {
        const checkInTime = new Date(dto.check_in_time);
        const { latitude, longitude, check_out_latitude, check_out_longitude } = dto;
        // Explicitly convert is_check_out to boolean, handling string values
        const is_check_out = typeof dto.is_check_out === 'string' 
            ? dto.is_check_out === 'true' 
            : Boolean(dto.is_check_out);
        

        // Check if employee is assigned to any active shift
        const assignment = await this.shiftAttendanceEmployeeRepository.findOne({
            where: { employee_id: employeeId },
            relations: ['attendanceShift'],
        });

        if (!assignment) {
            throw new BadRequestException('You do not have a WFH attendance period assigned. Please contact HR for assistance.');
        }

        const shift = assignment.attendanceShift;
        const today = moment().startOf('day');
        const shiftStartDate = moment(shift.start_date).startOf('day');
        const shiftEndDate = moment(shift.end_date).startOf('day');

        // Check if today is within the shift period
        if (today.isBefore(shiftStartDate) || today.isAfter(shiftEndDate)) {
            throw new BadRequestException('Your WFH attendance period is not active. Please contact HR for assistance.');
        }

        // Check if already checked in today
        const todayStart = moment().startOf('day').toDate();
        const todayEnd = moment().endOf('day').toDate();

        const existingAttendance = await this.attendanceRepository.findOne({
            where: {
                employee_id: employeeId,
                check_in_time: Between(todayStart, todayEnd),
            },
        });

        if (is_check_out) {
            if (!existingAttendance) {
                throw new BadRequestException('You cannot check out without checking in first today.');
            }
            if (existingAttendance.check_out_time) {
                throw new ConflictException('You have already checked out today.');
            }

            existingAttendance.check_out_time = new Date();
            // Update checkout location if provided
            if (check_out_latitude !== undefined && check_out_longitude !== undefined) {
                existingAttendance.check_out_latitude = check_out_latitude;
                existingAttendance.check_out_longitude = check_out_longitude;
                existingAttendance.check_out_address = await this.getAddressFromCoords(check_out_latitude, check_out_longitude);
            }
            // Update checkout photo if provided
            if (checkOutPhotoPath) {
                existingAttendance.check_out_photo_path = checkOutPhotoPath;
            }
            // Update checkout notes if provided
            if (dto.check_out_notes) {
                existingAttendance.check_out_notes = dto.check_out_notes;
            }
            return this.attendanceRepository.save(existingAttendance);
        } else {
            // Check-in logic
            if (existingAttendance) {
                throw new ConflictException('You have already checked in today. Only one check-in is allowed per day.');
            }

            const attendance = new Attendance();
            attendance.employee_id = employeeId;
            attendance.shift_id = shift.id; // Set the shift_id
            attendance.check_in_time = checkInTime;
            attendance.photo_path = photoPath ?? '';
            attendance.notes = dto.notes ?? '';
            attendance.status = dto.status ?? 'WFH';

            if (latitude !== undefined && longitude !== undefined) {
                attendance.latitude = latitude;
                attendance.longitude = longitude;
                attendance.address = await this.getAddressFromCoords(latitude, longitude);
            }

            return this.attendanceRepository.save(attendance);
        }
    }

    private async getAddressFromCoords(lat: number, lon: number): Promise<string> {
        try {
            const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`, {
                headers: { 'User-Agent': 'AttendanceApp/1.0' }
            });
            return (response.data as any)?.display_name || 'Address not found';
        } catch (error) {
            console.error('Reverse geocoding error:', error);
            return 'Failed to fetch address';
        }
    }

    /**
     * Get employee's current shift assignment and status
     * @param employeeId - Employee ID
     * @returns Shift assignment information
     */
    async getEmployeeShiftStatus(employeeId: number): Promise<any> {
        const assignment = await this.shiftAttendanceEmployeeRepository.findOne({
            where: { employee_id: employeeId },
            relations: ['attendanceShift'],
        });

        if (!assignment) {
            return {
                hasShift: false,
                message: 'You do not have a WFH attendance period assigned. Please contact HR for assistance.',
                canCheckIn: false,
            };
        }

        const shift = assignment.attendanceShift;
        const today = moment().startOf('day');
        const shiftStartDate = moment(shift.start_date).startOf('day');
        const shiftEndDate = moment(shift.end_date).startOf('day');

        // Check if today is within the shift period (inclusive)
        if (today.isBefore(shiftStartDate) || today.isAfter(shiftEndDate)) {
            return {
                hasShift: true,
                shift: {
                    name: shift.name,
                    check_in_time: shift.check_in_time,
                    check_out_time: shift.check_out_time,
                    start_date: shift.start_date,
                    end_date: shift.end_date,
                },
                message: 'Your WFH attendance period is not active. Please contact HR for assistance.',
                canCheckIn: false,
            };
        }

        // Parse shift times
        const [checkInHour, checkInMinute] = shift.check_in_time.split(':').map(Number);
        const shiftCheckInTime = new Date();
        shiftCheckInTime.setHours(checkInHour, checkInMinute, 0, 0);

        // Check if current time is within allowed clock-in window
        const now = new Date();
        const thirtyMinutesBeforeShift = new Date(shiftCheckInTime.getTime() - 30 * 60 * 1000);
        const thirtyMinutesAfterShift = new Date(shiftCheckInTime.getTime() + 30 * 60 * 1000);
        const canCheckIn = now >= thirtyMinutesBeforeShift && now <= thirtyMinutesAfterShift;

        // Check if already checked in today
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);

        const existingAttendance = await this.attendanceRepository.findOne({
            where: {
                employee_id: employeeId,
                check_in_time: Between(todayStart, todayEnd),
            },
        });

        let message = '';
        if (existingAttendance) {
            message = 'You have already checked in today.';
        } else if (canCheckIn) {
            message = 'You can check in now.';
        } else {
            message = `Check-in is only allowed between ${shift.check_in_time} ± 30 minutes.`;
        }

        return {
            hasShift: true,
            shift: {
                name: shift.name,
                check_in_time: shift.check_in_time,
                check_out_time: shift.check_out_time,
                start_date: shift.start_date,
                end_date: shift.end_date,
            },
            message,
            canCheckIn: canCheckIn && !existingAttendance,
            canCheckOut: !!existingAttendance && !existingAttendance.check_out_time,
            alreadyCheckedIn: !!existingAttendance,
            alreadyCheckedOut: !!existingAttendance?.check_out_time,
            nextCheckInWindow: {
                start: thirtyMinutesBeforeShift,
                end: thirtyMinutesAfterShift,
            },
        };
    }

    /**
     * Get all attendance records with pagination and filtering
     * @param searchDto Search parameters
     * @returns Paginated list of attendance records
     */
    async findAll(searchDto?: SearchDto): Promise<any> {
        const { page = 1, limit = 10, search } = searchDto || {};
        const skip = (page - 1) * limit;

        const queryBuilder = this.attendanceRepository.createQueryBuilder('attendance')
            .leftJoinAndSelect('attendance.employee', 'employee')
            .leftJoinAndSelect('attendance.shift', 'shift')
            .orderBy('attendance.check_in_time', 'DESC')
            .skip(skip)
            .take(limit);

        if (search) {
            queryBuilder.andWhere('employee.name LIKE :search', { search: `%${search}%` });
        }

        const [attendances, total] = await queryBuilder.getManyAndCount();


        const result = createPaginatedResponse(attendances, total, page, limit);
        return result;
    }

    /**
     * Get attendance records for specific employee
     * @param employeeId - Employee ID
     * @returns Attendance records for employee
     */
    async findByEmployee(employeeId: number): Promise<Attendance[]> {
        return this.attendanceRepository.find({
            where: { employee_id: employeeId },
            relations: ['employee', 'shift'],
            order: { check_in_time: 'DESC' },
        });
    }

    /**
     * Get attendance record by ID
     * @param id - Attendance record ID
     * @returns Attendance record
     */
    async findOne(id: number): Promise<Attendance> {
        const record = await this.attendanceRepository.findOne({ where: { id } });
        if (!record) throw new NotFoundException(`Attendance #${id} not found`);
        return record;
    }

    /**
     * Delete attendance record
     * @param id - Attendance record ID
     * @returns Deletion message
     */
    async remove(id: number): Promise<{ message: string }> {
        const record = await this.attendanceRepository.findOne({ where: { id } });
        if (!record) throw new NotFoundException(`Attendance #${id} not found`);
        await this.attendanceRepository.remove(record);
        return { message: `Attendance #${id} deleted` };
    }
}

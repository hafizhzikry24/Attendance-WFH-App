import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Attendance } from './attendance.entity';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { SearchDto } from '../common/dto/pagination.dto';
import { createPaginatedResponse } from '../common/dto/response.dto';
import { Employee } from '../employees/employee.entity';

@Injectable()
export class AttendancesService {
    constructor(
        @InjectRepository(Attendance)
        private readonly attendanceRepository: Repository<Attendance>,
    ) { }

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

}

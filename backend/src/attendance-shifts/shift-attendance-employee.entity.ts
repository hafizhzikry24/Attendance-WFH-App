import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    ManyToOne,
    JoinColumn,
    Unique,
    Index,
} from 'typeorm';
import { AttendanceShift } from './attendance-shift.entity';
import { Employee } from '../employees/employee.entity';

@Entity('shift_attendance_employee')
@Unique(['employee', 'attendanceShift'])
export class ShiftAttendanceEmployee {
    @PrimaryGeneratedColumn('increment')
    id: number;

    /**
     * Attendance shift assigned to employee
     */
    @ManyToOne(() => AttendanceShift, { eager: true })
    @JoinColumn({ name: 'attendance_shift_id' })
    attendanceShift: AttendanceShift;

    /**
     * Attendance shift ID
     */
    @Column({ name: 'attendance_shift_id' })
    @Index()
    attendance_shift_id: number;

    /**
     * Employee assigned to this shift
     */
    @ManyToOne(() => Employee, { eager: true })
    @JoinColumn({ name: 'employee_id' })
    employee: Employee;

    /**
     * Employee ID
     */
    @Column({ name: 'employee_id' })
    @Index()
    employee_id: number;

    @CreateDateColumn()
    created_at: Date;
}

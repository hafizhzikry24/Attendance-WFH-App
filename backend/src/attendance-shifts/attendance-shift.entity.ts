import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    OneToMany,
    Index,
} from 'typeorm';
import { ShiftAttendanceEmployee } from './shift-attendance-employee.entity';

@Entity('attendance_shifts')
export class AttendanceShift {
    @PrimaryGeneratedColumn('increment')
    id: number;

    @Column({ length: 100 })
    @Index()
    name: string;

    @Column({ type: 'time' })
    check_in_time: string;

    @Column({ type: 'time' })
    check_out_time: string;

    @Column({ type: 'date' })
    start_date: Date;

    @Column({ type: 'date' })
    end_date: Date;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    @DeleteDateColumn()
    deleted_at: Date;

    /**
     * Employee assignments for this shift
     */
    @OneToMany(() => ShiftAttendanceEmployee, (shiftAttendanceEmployee) => shiftAttendanceEmployee.attendanceShift)
    shiftAttendanceEmployees: ShiftAttendanceEmployee[];

    /**
     * Computed property for employee count (not stored in database)
     */
    employeeCount?: number;
}

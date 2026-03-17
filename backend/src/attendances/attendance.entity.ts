import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    ManyToOne,
    JoinColumn,
    Index,
} from 'typeorm';
import { Employee } from '../employees/employee.entity';
import { AttendanceShift } from '../attendance-shifts/attendance-shift.entity';

@Entity('attendances')
export class Attendance {
    @PrimaryGeneratedColumn('increment')
    id: number;

    /**
     * Employee who created this attendance record
     */
    @ManyToOne(() => Employee, { eager: true, nullable: true })
    @JoinColumn({ name: 'employee_id' })
    employee: Employee;

    /**
     * Employee ID (for backward compatibility)
     */
    @Column({ name: 'employee_id', nullable: true })
    @Index()
    employee_id: number;

    /**
     * Shift associated with this attendance record
     */
    @ManyToOne(() => AttendanceShift, { eager: false, nullable: true })
    @JoinColumn({ name: 'shift_id' })
    shift: AttendanceShift;

    /**
     * Shift ID (foreign key)
     */
    @Column({ name: 'shift_id', nullable: true })
    @Index()
    shift_id: number;

    @Column({ type: 'timestamp' })
    check_in_time: Date;

    @Column({ type: 'timestamp', nullable: true })
    check_out_time: Date;

    @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
    latitude: number;

    @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
    longitude: number;

    @Column({ type: 'text', nullable: true })
    address: string;

    @Column({ nullable: true, length: 255 })
    photo_path: string;

    @Column({ nullable: true, type: 'text' })
    notes: string;

    @Column({ type: 'decimal', precision: 10, scale: 8, nullable: true })
    check_out_latitude: number;

    @Column({ type: 'decimal', precision: 11, scale: 8, nullable: true })
    check_out_longitude: number;

    @Column({ type: 'text', nullable: true })
    check_out_address: string;

    @Column({ nullable: true, length: 255 })
    check_out_photo_path: string;

    @Column({ nullable: true, type: 'text' })
    check_out_notes: string;

    @Column({ nullable: true, length: 50 })
    status: string;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    @DeleteDateColumn()
    deleted_at: Date;
}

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
import { Attendance } from '../attendances/attendance.entity';

@Entity('employees')
export class Employee {
    @PrimaryGeneratedColumn('increment')
    id: number;

    @Column({ length: 100 })
    name: string;

    @Column({ unique: true, length: 100 })
    email: string;

    @Column()
    password: string;

    @Column({ nullable: true, length: 20 })
    phone: string;

    @Column({ nullable: true, length: 100 })
    department: string;

    @Column({ nullable: true, length: 100 })
    position: string;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;

    @DeleteDateColumn()
    deleted_at: Date;

    /**
     * Attendance records created by this employee
     */
    @OneToMany(() => Attendance, (attendance) => attendance.employee)
    attendances: Attendance[];
}

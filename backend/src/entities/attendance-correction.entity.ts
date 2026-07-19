import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { AttendanceStatus } from '../common/enums';
import { Attendance } from './attendance.entity';
import { User } from './user.entity';

@Entity('attendance_corrections')
export class AttendanceCorrection {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  attendanceId: number;

  @ManyToOne(() => Attendance, (attendance) => attendance.corrections)
  @JoinColumn({ name: 'attendanceId' })
  attendance: Attendance;

  @Column()
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'enum', enum: AttendanceStatus })
  oldStatus: AttendanceStatus;

  @Column({ type: 'enum', enum: AttendanceStatus })
  newStatus: AttendanceStatus;

  @Column()
  reason: string;

  @CreateDateColumn()
  createdAt: Date;
}

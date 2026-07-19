import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  OneToMany,
} from 'typeorm';
import { Mark } from './mark.entity';
import { Attendance } from './attendance.entity';
import { Prediction } from './prediction.entity';

@Entity('students')
export class Student {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  rollNumber: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  contactNumber: string;

  @Column()
  program: string;

  @OneToMany(() => Mark, (mark) => mark.student)
  marks: Mark[];

  @OneToMany(() => Attendance, (attendance) => attendance.student)
  attendanceRecords: Attendance[];

  @OneToMany(() => Prediction, (prediction) => prediction.student)
  predictions: Prediction[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date | null;
}

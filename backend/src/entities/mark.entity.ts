import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { MarkType } from '../common/enums';
import { Student } from './student.entity';
import { MarkAudit } from './mark-audit.entity';

@Entity('marks')
export class Mark {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  studentId: number;

  @ManyToOne(() => Student, (student) => student.marks)
  @JoinColumn({ name: 'studentId' })
  student: Student;

  @Column({ type: 'enum', enum: MarkType })
  type: MarkType;

  @Column({ nullable: true })
  title: string;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  score: number;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  maxScore: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 1 })
  weight: number;

  @Column({ type: 'date', nullable: true })
  submissionDate: Date | null;

  @OneToMany(() => MarkAudit, (audit) => audit.mark)
  auditTrail: MarkAudit[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

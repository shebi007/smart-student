import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { RiskLevel } from '../common/enums';
import { Student } from './student.entity';

@Entity('predictions')
export class Prediction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  studentId: number;

  @ManyToOne(() => Student, (student) => student.predictions)
  @JoinColumn({ name: 'studentId' })
  student: Student;

  @Column({ length: 2 })
  predictedGrade: string;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  predictedPercentage: number;

  @Column({ type: 'enum', enum: RiskLevel })
  riskLevel: RiskLevel;

  @Column({ type: 'decimal', precision: 5, scale: 4 })
  confidence: number;

  @Column()
  modelVersion: string;

  @Column({ type: 'varchar', length: 2, nullable: true })
  actualGrade: string | null;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  actualPercentage: number | null;

  @CreateDateColumn()
  createdAt: Date;
}

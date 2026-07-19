import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
} from 'typeorm';

@Entity('grading_config')
export class GradingConfig {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 2 })
  grade: string;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  minPercentage: number;

  @UpdateDateColumn()
  updatedAt: Date;
}

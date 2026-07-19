import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('ml_training_runs')
export class MlTrainingRun {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  modelVersion: string;

  @Column()
  algorithm: string;

  @Column({ type: 'json' })
  hyperparameters: Record<string, unknown>;

  @Column({ type: 'decimal', precision: 5, scale: 4 })
  accuracy: number;

  @Column({ type: 'decimal', precision: 5, scale: 4 })
  precision: number;

  @Column({ type: 'decimal', precision: 5, scale: 4 })
  recall: number;

  @Column({ type: 'decimal', precision: 5, scale: 4 })
  f1Score: number;

  @CreateDateColumn()
  createdAt: Date;
}

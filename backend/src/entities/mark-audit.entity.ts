import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Mark } from './mark.entity';
import { User } from './user.entity';

@Entity('mark_audits')
export class MarkAudit {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  markId: number;

  @ManyToOne(() => Mark, (mark) => mark.auditTrail)
  @JoinColumn({ name: 'markId' })
  mark: Mark;

  @Column()
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  oldScore: number;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  newScore: number;

  @Column({ nullable: true })
  reason: string;

  @CreateDateColumn()
  createdAt: Date;
}

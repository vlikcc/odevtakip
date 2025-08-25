import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'actorUserId' })
  actorUser: User;

  @Column({ type: 'bigint', nullable: false })
  actorUserId: number;

  @Column({ type: 'varchar', length: 100, nullable: false })
  action: string; // e.g., 'user_created', 'assignment_created', 'submission_submitted'

  @Column({ type: 'varchar', length: 100, nullable: true })
  target?: string; // e.g., 'user:123', 'assignment:456'

  @Column({ type: 'jsonb', nullable: true })
  metaJson?: any;

  @CreateDateColumn()
  createdAt: Date;
}


import { Entity, ManyToOne, JoinColumn, PrimaryColumn, CreateDateColumn } from 'typeorm';
import { Assignment } from './assignment.entity';
import { Parent } from './parent.entity';

@Entity('parent_acks')
export class ParentAck {
  @PrimaryColumn({ type: 'bigint' })
  assignmentId: number;

  @PrimaryColumn({ type: 'bigint' })
  parentId: number;

  @ManyToOne(() => Assignment, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'assignmentId' })
  assignment: Assignment;

  @ManyToOne(() => Parent, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parentId' })
  parent: Parent;

  @CreateDateColumn()
  ackAt: Date;
}


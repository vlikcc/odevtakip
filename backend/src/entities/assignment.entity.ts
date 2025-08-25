import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Teacher } from './teacher.entity';
import { Class } from './class.entity';
import { AssignmentTarget } from './assignment-target.entity';
import { Submission } from './submission.entity';
import { ParentAck } from './parent-ack.entity';

export enum AssignmentVisibilityScope {
  CLASS = 'class',
  SELECTED_STUDENTS = 'selected_students'
}

@Entity('assignments')
export class Assignment extends BaseEntity {

  @ManyToOne(() => Teacher, { nullable: false })
  @JoinColumn({ name: 'creatorTeacherId' })
  creatorTeacher: Teacher;

  @Column({ type: 'bigint', nullable: false })
  creatorTeacherId: number;

  @ManyToOne(() => Class, { nullable: true })
  @JoinColumn({ name: 'classId' })
  class?: Class;

  @Column({ type: 'bigint', nullable: true })
  classId?: number;

  @Column({ type: 'varchar', length: 255, nullable: false })
  title: string;

  @Column({ type: 'text', nullable: true })
  bodyMd?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  subject?: string;

  @Column({ type: 'timestamptz', nullable: false })
  dueAt: Date;

  @Column({
    type: 'enum',
    enum: AssignmentVisibilityScope,
    nullable: false
  })
  visibilityScope: AssignmentVisibilityScope;

  @Column({ type: 'jsonb', default: '[]' })
  attachmentsJson: any[];

  @OneToMany(() => AssignmentTarget, target => target.assignment)
  targets: AssignmentTarget[];

  @OneToMany(() => Submission, submission => submission.assignment)
  submissions: Submission[];

  @OneToMany(() => ParentAck, ack => ack.assignment)
  parentAcks: ParentAck[];
}


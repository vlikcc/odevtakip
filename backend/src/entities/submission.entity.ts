import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Assignment } from './assignment.entity';
import { Student } from './student.entity';

export enum SubmissionStatus {
  PENDING = 'pending',
  SUBMITTED = 'submitted'
}

@Entity('submissions')
export class Submission {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @ManyToOne(() => Assignment, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'assignmentId' })
  assignment: Assignment;

  @Column({ type: 'bigint', nullable: false })
  assignmentId: number;

  @ManyToOne(() => Student, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'studentId' })
  student: Student;

  @Column({ type: 'bigint', nullable: false })
  studentId: number;

  @Column({
    type: 'enum',
    enum: SubmissionStatus,
    default: SubmissionStatus.PENDING
  })
  status: SubmissionStatus;

  @Column({ type: 'timestamptz', nullable: true })
  submittedAt?: Date;

  @Column({ type: 'text', nullable: true })
  textMd?: string;

  @Column({ type: 'jsonb', default: '[]' })
  attachmentsJson: any[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}


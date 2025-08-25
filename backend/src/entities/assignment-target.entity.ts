import { Entity, ManyToOne, JoinColumn, PrimaryColumn } from 'typeorm';
import { Assignment } from './assignment.entity';
import { Student } from './student.entity';

@Entity('assignment_targets')
export class AssignmentTarget {
  @PrimaryColumn({ type: 'bigint' })
  assignmentId: number;

  @PrimaryColumn({ type: 'bigint' })
  studentId: number;

  @ManyToOne(() => Assignment, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'assignmentId' })
  assignment: Assignment;

  @ManyToOne(() => Student, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'studentId' })
  student: Student;
}


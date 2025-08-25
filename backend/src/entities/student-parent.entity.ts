import { Entity, ManyToOne, JoinColumn, PrimaryColumn, Column } from 'typeorm';
import { Student } from './student.entity';
import { Parent } from './parent.entity';

@Entity('student_parents')
export class StudentParent {
  @PrimaryColumn({ type: 'bigint' })
  studentId: number;

  @PrimaryColumn({ type: 'bigint' })
  parentId: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  relationship?: string; // e.g., 'mother', 'father', 'guardian'

  @ManyToOne(() => Student, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'studentId' })
  student: Student;

  @ManyToOne(() => Parent, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parentId' })
  parent: Parent;
}


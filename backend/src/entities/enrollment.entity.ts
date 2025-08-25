import { Entity, ManyToOne, JoinColumn, PrimaryColumn } from 'typeorm';
import { Class } from './class.entity';
import { Student } from './student.entity';

@Entity('enrollments')
export class Enrollment {
  @PrimaryColumn({ type: 'bigint' })
  classId: number;

  @PrimaryColumn({ type: 'bigint' })
  studentId: number;

  @ManyToOne(() => Class, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'classId' })
  class: Class;

  @ManyToOne(() => Student, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'studentId' })
  student: Student;
}


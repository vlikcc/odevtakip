import { Entity, Column, ManyToOne, JoinColumn, ManyToMany, OneToMany } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Teacher } from './teacher.entity';
import { Student } from './student.entity';
import { Assignment } from './assignment.entity';
import { Enrollment } from './enrollment.entity';

@Entity('classes')
export class Class extends BaseEntity {

  @ManyToOne(() => Teacher, { nullable: false })
  @JoinColumn({ name: 'teacherId' })
  teacher: Teacher;

  @Column({ type: 'bigint', nullable: false })
  teacherId: number;

  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  gradeLevel?: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @ManyToMany(() => Student, student => student.classes)
  students: Student[];

  @OneToMany(() => Enrollment, enrollment => enrollment.class)
  enrollments: Enrollment[];

  @OneToMany(() => Assignment, assignment => assignment.class)
  assignments: Assignment[];
}


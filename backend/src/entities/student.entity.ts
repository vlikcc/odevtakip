import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, ManyToMany, OneToMany } from 'typeorm';
import { User } from './user.entity';
import { Class } from './class.entity';
import { Parent } from './parent.entity';
import { Assignment } from './assignment.entity';
import { Submission } from './submission.entity';
import { Enrollment } from './enrollment.entity';
import { StudentParent } from './student-parent.entity';
import { AssignmentTarget } from './assignment-target.entity';

@Entity('students')
export class Student {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @OneToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'bigint', nullable: false })
  userId: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  gradeLevel?: string;

  @ManyToMany(() => Class, classEntity => classEntity.students)
  classes: Class[];

  @OneToMany(() => Enrollment, enrollment => enrollment.student)
  enrollments: Enrollment[];

  @ManyToMany(() => Parent, parent => parent.students)
  parents: Parent[];

  @OneToMany(() => StudentParent, studentParent => studentParent.student)
  studentParents: StudentParent[];

  @OneToMany(() => AssignmentTarget, target => target.student)
  assignmentTargets: AssignmentTarget[];

  @OneToMany(() => Submission, submission => submission.student)
  submissions: Submission[];
}


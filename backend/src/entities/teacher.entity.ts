import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from './user.entity';
import { Class } from './class.entity';
import { Assignment } from './assignment.entity';

@Entity('teachers')
export class Teacher {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @OneToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'bigint', nullable: false })
  userId: number;

  @OneToMany(() => Class, classEntity => classEntity.teacher)
  classes: Class[];

  @OneToMany(() => Assignment, assignment => assignment.creatorTeacher)
  assignments: Assignment[];
}


import { Entity, Column, OneToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from './base.entity';
import { Teacher } from './teacher.entity';
import { Student } from './student.entity';
import { Parent } from './parent.entity';

export enum UserRole {
  TEACHER = 'teacher',
  STUDENT = 'student',
  PARENT = 'parent'
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended'
}

@Entity('users')
export class User extends BaseEntity {
  @Column({
    type: 'enum',
    enum: UserRole,
    nullable: false
  })
  role: UserRole;

  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string;

  @Column({ type: 'varchar', length: 255, unique: true, nullable: false })
  email: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone?: string;

  @Column({ type: 'varchar', length: 255, nullable: false })
  passwordHash: string;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.ACTIVE
  })
  status: UserStatus;

  // Role-specific relations
  @OneToOne(() => Teacher, teacher => teacher.user, { cascade: true })
  teacher?: Teacher;

  @OneToOne(() => Student, student => student.user, { cascade: true })
  student?: Student;

  @OneToOne(() => Parent, parent => parent.user, { cascade: true })
  parent?: Parent;
}


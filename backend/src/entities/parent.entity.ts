import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, ManyToMany, OneToMany } from 'typeorm';
import { User } from './user.entity';
import { Student } from './student.entity';
import { StudentParent } from './student-parent.entity';
import { ParentAck } from './parent-ack.entity';

@Entity('parents')
export class Parent {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @OneToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'bigint', nullable: false })
  userId: number;

  @ManyToMany(() => Student, student => student.parents)
  students: Student[];

  @OneToMany(() => StudentParent, studentParent => studentParent.parent)
  studentParents: StudentParent[];

  @OneToMany(() => ParentAck, ack => ack.parent)
  acknowledgments: ParentAck[];
}


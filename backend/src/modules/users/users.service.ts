import { Injectable, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User, UserRole, UserStatus, Teacher, Student, Parent } from '../../entities';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Teacher)
    private teacherRepository: Repository<Teacher>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    @InjectRepository(Parent)
    private parentRepository: Repository<Parent>,
  ) {}

  async create(createUserDto: CreateUserDto, currentUser: User): Promise<User> {
    // Only teachers can create users
    if (currentUser.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Sadece öğretmenler kullanıcı oluşturabilir');
    }

    const { email, password, name, role, phone, status, gradeLevel } = createUserDto;

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('Bu e-posta adresi zaten kayıtlı');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = this.userRepository.create({
      name,
      email,
      passwordHash: hashedPassword,
      role,
      phone,
      status: status || UserStatus.ACTIVE,
    });

    const savedUser = await this.userRepository.save(user);

    // Create role-specific record and handle grade level for students
    if (role === UserRole.STUDENT && gradeLevel) {
      await this.studentRepository.save({
        userId: savedUser.id,
        gradeLevel,
      });
    } else {
      await this.createRoleSpecificRecord(savedUser);
    }

    return this.findOne(savedUser.id);
  }

  async findAll(currentUser: User): Promise<User[]> {
    // Teachers can see all users, students and parents see only themselves
    if (currentUser.role === UserRole.TEACHER) {
      return this.userRepository.find({
        relations: ['teacher', 'student', 'parent'],
        order: { createdAt: 'DESC' },
      });
    } else {
      return this.userRepository.find({
        where: { id: currentUser.id },
        relations: ['teacher', 'student', 'parent'],
      });
    }
  }

  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['teacher', 'student', 'parent'],
    });

    if (!user) {
      throw new NotFoundException('Kullanıcı bulunamadı');
    }

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      relations: ['teacher', 'student', 'parent'],
    });
  }

  async update(id: number, updateUserDto: UpdateUserDto, currentUser: User): Promise<User> {
    // Only teachers can update users, or users can update themselves
    if (currentUser.role !== UserRole.TEACHER && currentUser.id !== id) {
      throw new ForbiddenException('Bu işlemi yapmak için yetkiniz yok');
    }

    const user = await this.findOne(id);

    // Update user fields
    if (updateUserDto.name) user.name = updateUserDto.name;
    if (updateUserDto.phone !== undefined) user.phone = updateUserDto.phone;
    if (updateUserDto.status) user.status = updateUserDto.status;

    await this.userRepository.save(user);

    // Handle grade level update for students
    if (user.role === UserRole.STUDENT && updateUserDto.gradeLevel) {
      const student = await this.studentRepository.findOne({ where: { userId: id } });
      if (student) {
        await this.studentRepository.update(student.id, { gradeLevel: updateUserDto.gradeLevel });
      }
    }

    return this.findOne(id);
  }

  async remove(id: number, currentUser: User): Promise<void> {
    // Only teachers can delete users
    if (currentUser.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Sadece öğretmenler kullanıcı silebilir');
    }

    const user = await this.findOne(id);

    // Soft delete - set status to inactive
    user.status = UserStatus.INACTIVE;
    await this.userRepository.save(user);
  }

  async getStudentsByTeacher(teacherId: number): Promise<User[]> {
    // This will be implemented when we add class relationships
    return [];
  }

  async getParentsByTeacher(teacherId: number): Promise<User[]> {
    // This will be implemented when we add parent-student relationships
    return [];
  }

  private async createRoleSpecificRecord(user: User): Promise<void> {
    switch (user.role) {
      case UserRole.TEACHER:
        await this.teacherRepository.save({
          userId: user.id,
        });
        break;
      case UserRole.STUDENT:
        await this.studentRepository.save({
          userId: user.id,
        });
        break;
      case UserRole.PARENT:
        await this.parentRepository.save({
          userId: user.id,
        });
        break;
    }
  }
}


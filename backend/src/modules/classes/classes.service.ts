import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Class, User, UserRole, Enrollment, Student } from '../../entities';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { AddStudentDto } from './dto/add-student.dto';

@Injectable()
export class ClassesService {
  constructor(
    @InjectRepository(Class)
    private classRepository: Repository<Class>,
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
  ) {}

  async create(createClassDto: CreateClassDto, currentUser: User): Promise<Class> {
    // Only teachers can create classes
    if (currentUser.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Sadece öğretmenler sınıf oluşturabilir');
    }

    const { name, gradeLevel, description } = createClassDto;

    // Check if teacher exists
    if (!currentUser.teacher) {
      throw new ForbiddenException('Öğretmen profili bulunamadı');
    }

    const newClass = this.classRepository.create({
      name,
      gradeLevel,
      description,
      teacherId: currentUser.teacher.id,
    });

    return this.classRepository.save(newClass);
  }

  async findAll(currentUser: User): Promise<Class[]> {
    if (currentUser.role === UserRole.TEACHER) {
      // Teachers see only their own classes
      if (!currentUser.teacher) {
        return [];
      }
      return this.classRepository.find({
        where: { teacherId: currentUser.teacher.id },
        relations: ['students', 'assignments'],
        order: { createdAt: 'DESC' },
      });
    } else if (currentUser.role === UserRole.STUDENT) {
      // Students see their enrolled classes
      return this.classRepository.find({
        where: { students: { userId: currentUser.id } },
        relations: ['students', 'assignments', 'teacher', 'teacher.user'],
        order: { createdAt: 'DESC' },
      });
    } else if (currentUser.role === UserRole.PARENT) {
      // Parents see their children's classes
      return this.classRepository.find({
        where: { students: { parents: { userId: currentUser.id } } },
        relations: ['students', 'assignments', 'teacher', 'teacher.user'],
        order: { createdAt: 'DESC' },
      });
    }

    return [];
  }

  async findOne(id: number, currentUser: User): Promise<Class> {
    const classEntity = await this.classRepository.findOne({
      where: { id },
      relations: ['students', 'assignments', 'teacher', 'teacher.user'],
    });

    if (!classEntity) {
      throw new NotFoundException('Sınıf bulunamadı');
    }

    // Check permissions
    if (currentUser.role === UserRole.TEACHER && classEntity.teacherId !== currentUser.teacher?.id) {
      throw new ForbiddenException('Bu sınıfa erişim yetkiniz yok');
    }

    if (currentUser.role === UserRole.STUDENT) {
      const isEnrolled = classEntity.students.some(student => student.userId === currentUser.id);
      if (!isEnrolled) {
        throw new ForbiddenException('Bu sınıfa kayıtlı değilsiniz');
      }
    }

    if (currentUser.role === UserRole.PARENT) {
      const hasChildInClass = classEntity.students.some(student =>
        student.parents?.some(parent => parent.userId === currentUser.id)
      );
      if (!hasChildInClass) {
        throw new ForbiddenException('Çocuğunuz bu sınıfa kayıtlı değil');
      }
    }

    return classEntity;
  }

  async update(id: number, updateClassDto: UpdateClassDto, currentUser: User): Promise<Class> {
    // Only teachers can update classes
    if (currentUser.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Sadece öğretmenler sınıf güncelleyebilir');
    }

    const classEntity = await this.findOne(id, currentUser);

    // Check if teacher owns this class
    if (classEntity.teacherId !== currentUser.teacher?.id) {
      throw new ForbiddenException('Bu sınıfı güncelleme yetkiniz yok');
    }

    const { name, gradeLevel, description } = updateClassDto;

    if (name) classEntity.name = name;
    if (gradeLevel !== undefined) classEntity.gradeLevel = gradeLevel;
    if (description !== undefined) classEntity.description = description;

    return this.classRepository.save(classEntity);
  }

  async remove(id: number, currentUser: User): Promise<void> {
    // Only teachers can delete classes
    if (currentUser.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Sadece öğretmenler sınıf silebilir');
    }

    const classEntity = await this.findOne(id, currentUser);

    // Check if teacher owns this class
    if (classEntity.teacherId !== currentUser.teacher?.id) {
      throw new ForbiddenException('Bu sınıfı silme yetkiniz yok');
    }

    await this.classRepository.remove(classEntity);
  }

  async addStudents(classId: number, addStudentDto: AddStudentDto, currentUser: User): Promise<Class> {
    // Only teachers can add students to classes
    if (currentUser.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Sadece öğretmenler öğrenci ekleyebilir');
    }

    const classEntity = await this.findOne(classId, currentUser);

    // Check if teacher owns this class
    if (classEntity.teacherId !== currentUser.teacher?.id) {
      throw new ForbiddenException('Bu sınıfa öğrenci ekleme yetkiniz yok');
    }

    const { studentIds } = addStudentDto;

    // Get students
    const students = await this.studentRepository.find({
      where: { userId: In(studentIds) },
      relations: ['user'],
    });

    if (students.length !== studentIds.length) {
      throw new NotFoundException('Bazı öğrenciler bulunamadı');
    }

    // Check for existing enrollments
    for (const student of students) {
      const existingEnrollment = await this.enrollmentRepository.findOne({
        where: { classId, studentId: student.id },
      });

      if (existingEnrollment) {
        throw new ConflictException(`Öğrenci ${student.user.name} zaten bu sınıfa kayıtlı`);
      }
    }

    // Create enrollments
    const enrollments = students.map(student =>
      this.enrollmentRepository.create({
        classId,
        studentId: student.id,
      })
    );

    await this.enrollmentRepository.save(enrollments);

    return this.findOne(classId, currentUser);
  }

  async removeStudent(classId: number, studentId: number, currentUser: User): Promise<Class> {
    // Only teachers can remove students from classes
    if (currentUser.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Sadece öğretmenler öğrenci çıkarabilir');
    }

    const classEntity = await this.findOne(classId, currentUser);

    // Check if teacher owns this class
    if (classEntity.teacherId !== currentUser.teacher?.id) {
      throw new ForbiddenException('Bu sınıftan öğrenci çıkarma yetkiniz yok');
    }

    // Find enrollment
    const enrollment = await this.enrollmentRepository.findOne({
      where: { classId, studentId },
    });

    if (!enrollment) {
      throw new NotFoundException('Öğrenci bu sınıfa kayıtlı değil');
    }

    await this.enrollmentRepository.remove(enrollment);

    return this.findOne(classId, currentUser);
  }
}

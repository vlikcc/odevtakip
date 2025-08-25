import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import {
  Assignment,
  AssignmentTarget,
  User,
  UserRole,
  AssignmentVisibilityScope,
  Student,
  Class
} from '../../entities';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';

@Injectable()
export class AssignmentsService {
  constructor(
    @InjectRepository(Assignment)
    private assignmentRepository: Repository<Assignment>,
    @InjectRepository(AssignmentTarget)
    private assignmentTargetRepository: Repository<AssignmentTarget>,
    @InjectRepository(Student)
    private studentRepository: Repository<Student>,
    @InjectRepository(Class)
    private classRepository: Repository<Class>,
  ) {}

  async create(createAssignmentDto: CreateAssignmentDto, currentUser: User): Promise<Assignment> {
    // Only teachers can create assignments
    if (currentUser.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Sadece öğretmenler ödev oluşturabilir');
    }

    if (!currentUser.teacher) {
      throw new ForbiddenException('Öğretmen profili bulunamadı');
    }

    const {
      title,
      bodyMd,
      subject,
      dueAt,
      visibilityScope,
      classId,
      targetStudentIds,
      attachmentsJson
    } = createAssignmentDto;

    // Validate visibility scope and targets
    if (visibilityScope === AssignmentVisibilityScope.CLASS && !classId) {
      throw new BadRequestException('Sınıf görünürlüğü için sınıf ID zorunludur');
    }

    if (visibilityScope === AssignmentVisibilityScope.SELECTED_STUDENTS && (!targetStudentIds || targetStudentIds.length === 0)) {
      throw new BadRequestException('Seçili öğrenciler görünürlüğü için öğrenci ID\'leri zorunludur');
    }

    // Validate class ownership if class is specified
    if (classId) {
      const classEntity = await this.classRepository.findOne({
        where: { id: classId, teacherId: currentUser.teacher.id },
      });

      if (!classEntity) {
        throw new ForbiddenException('Bu sınıf size ait değil veya bulunamadı');
      }
    }

    // Validate target students if specified
    let targetStudents: Student[] = [];
    if (targetStudentIds && targetStudentIds.length > 0) {
      targetStudents = await this.studentRepository.find({
        where: { userId: In(targetStudentIds) },
      });

      if (targetStudents.length !== targetStudentIds.length) {
        throw new NotFoundException('Bazı hedef öğrenciler bulunamadı');
      }
    }

    // Create assignment
    const assignment = this.assignmentRepository.create({
      title,
      bodyMd,
      subject,
      dueAt: new Date(dueAt),
      visibilityScope,
      classId,
      creatorTeacherId: currentUser.teacher.id,
      attachmentsJson: attachmentsJson || [],
    });

    const savedAssignment = await this.assignmentRepository.save(assignment);

    // Create assignment targets for selected students
    if (visibilityScope === AssignmentVisibilityScope.SELECTED_STUDENTS && targetStudents.length > 0) {
      const targets = targetStudents.map(student =>
        this.assignmentTargetRepository.create({
          assignmentId: savedAssignment.id,
          studentId: student.id,
        })
      );

      await this.assignmentTargetRepository.save(targets);
    }

    return this.findOne(savedAssignment.id, currentUser);
  }

  async findAll(currentUser: User): Promise<Assignment[]> {
    const relations = ['targets', 'targets.student', 'targets.student.user', 'class', 'creatorTeacher', 'creatorTeacher.user'];

    if (currentUser.role === UserRole.TEACHER) {
      // Teachers see their own assignments
      if (!currentUser.teacher) {
        return [];
      }
      return this.assignmentRepository.find({
        where: { creatorTeacherId: currentUser.teacher.id },
        relations,
        order: { createdAt: 'DESC' },
      });
    } else if (currentUser.role === UserRole.STUDENT) {
      // Students see assignments targeted to them or their class
      if (!currentUser.student) {
        return [];
      }

      const studentId = currentUser.student.id;

      return this.assignmentRepository
        .createQueryBuilder('assignment')
        .leftJoinAndSelect('assignment.targets', 'target')
        .leftJoinAndSelect('assignment.class', 'class')
        .leftJoinAndSelect('assignment.creatorTeacher', 'creatorTeacher')
        .leftJoinAndSelect('creatorTeacher.user', 'creatorUser')
        .leftJoinAndSelect('class.students', 'classStudent')
        .where(
          `(assignment.visibilityScope = :classScope AND class.id IN (
            SELECT c.id FROM classes c
            INNER JOIN enrollments e ON e.classId = c.id
            WHERE e.studentId = :studentId
          ))`,
          { classScope: AssignmentVisibilityScope.CLASS, studentId }
        )
        .orWhere(
          `(assignment.visibilityScope = :selectedScope AND target.studentId = :studentId)`,
          { selectedScope: AssignmentVisibilityScope.SELECTED_STUDENTS, studentId }
        )
        .orderBy('assignment.createdAt', 'DESC')
        .getMany();
    } else if (currentUser.role === UserRole.PARENT) {
      // Parents see assignments for their children
      return this.assignmentRepository
        .createQueryBuilder('assignment')
        .leftJoinAndSelect('assignment.targets', 'target')
        .leftJoinAndSelect('assignment.class', 'class')
        .leftJoinAndSelect('assignment.creatorTeacher', 'creatorTeacher')
        .leftJoinAndSelect('creatorTeacher.user', 'creatorUser')
        .leftJoinAndSelect('target.student', 'student')
        .leftJoinAndSelect('student_parents', 'sp', 'sp.studentId = student.id')
        .where('sp.parentId IN (SELECT p.id FROM parents p WHERE p.userId = :parentUserId)', {
          parentUserId: currentUser.id
        })
        .orWhere(
          `assignment.classId IN (
            SELECT c.id FROM classes c
            INNER JOIN enrollments e ON e.classId = c.id
            INNER JOIN student_parents sp ON sp.studentId = e.studentId
            WHERE sp.parentId IN (SELECT p.id FROM parents p WHERE p.userId = :parentUserId)
          )`,
          { parentUserId: currentUser.id }
        )
        .orderBy('assignment.createdAt', 'DESC')
        .getMany();
    }

    return [];
  }

  async findOne(id: number, currentUser: User): Promise<Assignment> {
    const assignment = await this.assignmentRepository.findOne({
      where: { id },
      relations: [
        'targets',
        'targets.student',
        'targets.student.user',
        'class',
        'creatorTeacher',
        'creatorTeacher.user',
        'submissions',
        'parentAcks'
      ],
    });

    if (!assignment) {
      throw new NotFoundException('Ödev bulunamadı');
    }

    // Check permissions
    if (currentUser.role === UserRole.TEACHER && assignment.creatorTeacherId !== currentUser.teacher?.id) {
      throw new ForbiddenException('Bu ödeve erişim yetkiniz yok');
    }

    if (currentUser.role === UserRole.STUDENT) {
      const hasAccess = await this.checkStudentAccess(assignment, currentUser.student!.id);
      if (!hasAccess) {
        throw new ForbiddenException('Bu ödeve erişim yetkiniz yok');
      }
    }

    if (currentUser.role === UserRole.PARENT) {
      const hasAccess = await this.checkParentAccess(assignment, currentUser.id);
      if (!hasAccess) {
        throw new ForbiddenException('Bu ödeve erişim yetkiniz yok');
      }
    }

    return assignment;
  }

  async update(id: number, updateAssignmentDto: UpdateAssignmentDto, currentUser: User): Promise<Assignment> {
    // Only teachers can update assignments
    if (currentUser.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Sadece öğretmenler ödev güncelleyebilir');
    }

    const assignment = await this.findOne(id, currentUser);

    // Check ownership
    if (assignment.creatorTeacherId !== currentUser.teacher?.id) {
      throw new ForbiddenException('Bu ödevi güncelleme yetkiniz yok');
    }

    const { targetStudentIds, ...updateData } = updateAssignmentDto;

    // Update basic fields
    Object.assign(assignment, updateData);

    // Handle target students update if provided
    if (targetStudentIds !== undefined && assignment.visibilityScope === AssignmentVisibilityScope.SELECTED_STUDENTS) {
      // Remove existing targets
      await this.assignmentTargetRepository.delete({ assignmentId: id });

      // Add new targets
      if (targetStudentIds.length > 0) {
        const students = await this.studentRepository.find({
          where: { userId: In(targetStudentIds) },
        });

        if (students.length !== targetStudentIds.length) {
          throw new NotFoundException('Bazı hedef öğrenciler bulunamadı');
        }

        const targets = students.map(student =>
          this.assignmentTargetRepository.create({
            assignmentId: id,
            studentId: student.id,
          })
        );

        await this.assignmentTargetRepository.save(targets);
      }
    }

    return this.assignmentRepository.save(assignment);
  }

  async remove(id: number, currentUser: User): Promise<void> {
    // Only teachers can delete assignments
    if (currentUser.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Sadece öğretmenler ödev silebilir');
    }

    const assignment = await this.findOne(id, currentUser);

    // Check ownership
    if (assignment.creatorTeacherId !== currentUser.teacher?.id) {
      throw new ForbiddenException('Bu ödevi silme yetkiniz yok');
    }

    await this.assignmentRepository.remove(assignment);
  }

  private async checkStudentAccess(assignment: Assignment, studentId: number): Promise<boolean> {
    if (assignment.visibilityScope === AssignmentVisibilityScope.CLASS) {
      // Check if student is enrolled in the class
      const enrollment = await this.assignmentRepository.query(`
        SELECT 1 FROM enrollments e
        WHERE e.classId = $1 AND e.studentId = $2
      `, [assignment.classId, studentId]);

      return enrollment.length > 0;
    } else if (assignment.visibilityScope === AssignmentVisibilityScope.SELECTED_STUDENTS) {
      // Check if student is in targets
      const target = await this.assignmentTargetRepository.findOne({
        where: { assignmentId: assignment.id, studentId },
      });

      return !!target;
    }

    return false;
  }

  private async checkParentAccess(assignment: Assignment, parentUserId: number): Promise<boolean> {
    const result = await this.assignmentRepository.query(`
      SELECT 1 FROM assignments a
      LEFT JOIN assignment_targets at ON at.assignmentId = a.id
      LEFT JOIN student_parents sp ON sp.studentId = at.studentId OR sp.studentId IN (
        SELECT e.studentId FROM enrollments e WHERE e.classId = a.classId
      )
      WHERE a.id = $1 AND sp.parentId IN (
        SELECT p.id FROM parents p WHERE p.userId = $2
      )
      LIMIT 1
    `, [assignment.id, parentUserId]);

    return result.length > 0;
  }
}

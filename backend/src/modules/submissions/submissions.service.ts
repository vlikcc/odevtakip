import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Submission,
  SubmissionStatus,
  ParentAck,
  User,
  UserRole,
  Assignment,
  AssignmentVisibilityScope,
  AssignmentTarget
} from '../../entities';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { UpdateSubmissionDto } from './dto/update-submission.dto';
import { AckAssignmentDto } from './dto/ack-assignment.dto';

@Injectable()
export class SubmissionsService {
  constructor(
    @InjectRepository(Submission)
    private submissionRepository: Repository<Submission>,
    @InjectRepository(ParentAck)
    private parentAckRepository: Repository<ParentAck>,
    @InjectRepository(Assignment)
    private assignmentRepository: Repository<Assignment>,
    @InjectRepository(AssignmentTarget)
    private assignmentTargetRepository: Repository<AssignmentTarget>,
  ) {}

  async create(assignmentId: number, createSubmissionDto: CreateSubmissionDto, currentUser: User): Promise<Submission> {
    // Only students can create submissions
    if (currentUser.role !== UserRole.STUDENT) {
      throw new ForbiddenException('Sadece öğrenciler teslim oluşturabilir');
    }

    if (!currentUser.student) {
      throw new ForbiddenException('Öğrenci profili bulunamadı');
    }

    const assignment = await this.assignmentRepository.findOne({
      where: { id: assignmentId },
      relations: ['targets', 'class'],
    });

    if (!assignment) {
      throw new NotFoundException('Ödev bulunamadı');
    }

    // Check if student has access to this assignment
    const hasAccess = await this.checkStudentAccess(assignment, currentUser.student.id);
    if (!hasAccess) {
      throw new ForbiddenException('Bu ödeve erişim yetkiniz yok');
    }

    // Check if submission already exists
    const existingSubmission = await this.submissionRepository.findOne({
      where: { assignmentId, studentId: currentUser.student.id },
    });

    if (existingSubmission) {
      throw new ConflictException('Bu ödev için zaten teslim oluşturmuşsunuz');
    }

    // Check if assignment is still active (not past due date)
    const now = new Date();
    if (assignment.dueAt < now) {
      throw new ForbiddenException('Ödev teslim tarihi geçmiş');
    }

    const { textMd, attachmentsJson } = createSubmissionDto;

    const submission = this.submissionRepository.create({
      assignmentId,
      studentId: currentUser.student.id,
      status: SubmissionStatus.SUBMITTED,
      submittedAt: now,
      textMd,
      attachmentsJson: attachmentsJson || [],
    });

    return this.submissionRepository.save(submission);
  }

  async findAll(currentUser: User): Promise<Submission[]> {
    if (currentUser.role === UserRole.STUDENT) {
      // Students see their own submissions
      if (!currentUser.student) {
        return [];
      }
      return this.submissionRepository.find({
        where: { studentId: currentUser.student.id },
        relations: ['assignment', 'assignment.creatorTeacher', 'assignment.creatorTeacher.user'],
        order: { createdAt: 'DESC' },
      });
    } else if (currentUser.role === UserRole.TEACHER) {
      // Teachers see submissions for their assignments
      if (!currentUser.teacher) {
        return [];
      }
      return this.submissionRepository.find({
        where: {
          assignment: { creatorTeacherId: currentUser.teacher.id }
        },
        relations: ['assignment', 'student', 'student.user'],
        order: { createdAt: 'DESC' },
      });
    } else if (currentUser.role === UserRole.PARENT) {
      // Parents see submissions from their children
      return this.submissionRepository.find({
        where: {
          student: {
            parents: { userId: currentUser.id }
          }
        },
        relations: ['assignment', 'student', 'student.user'],
        order: { createdAt: 'DESC' },
      });
    }

    return [];
  }

  async findOne(id: number, currentUser: User): Promise<Submission> {
    const submission = await this.submissionRepository.findOne({
      where: { id },
      relations: ['assignment', 'student', 'student.user', 'assignment.creatorTeacher', 'assignment.creatorTeacher.user'],
    });

    if (!submission) {
      throw new NotFoundException('Teslim bulunamadı');
    }

    // Check permissions
    if (currentUser.role === UserRole.STUDENT && submission.studentId !== currentUser.student?.id) {
      throw new ForbiddenException('Bu teslime erişim yetkiniz yok');
    }

    if (currentUser.role === UserRole.TEACHER && submission.assignment.creatorTeacherId !== currentUser.teacher?.id) {
      throw new ForbiddenException('Bu teslime erişim yetkiniz yok');
    }

    if (currentUser.role === UserRole.PARENT) {
      const hasAccess = await this.checkParentAccess(submission, currentUser.id);
      if (!hasAccess) {
        throw new ForbiddenException('Bu teslime erişim yetkiniz yok');
      }
    }

    return submission;
  }

  async update(id: number, updateSubmissionDto: UpdateSubmissionDto, currentUser: User): Promise<Submission> {
    // Only students can update their own submissions
    if (currentUser.role !== UserRole.STUDENT) {
      throw new ForbiddenException('Sadece öğrenciler teslim güncelleyebilir');
    }

    const submission = await this.findOne(id, currentUser);

    // Check ownership
    if (submission.studentId !== currentUser.student?.id) {
      throw new ForbiddenException('Bu teslimi güncelleme yetkiniz yok');
    }

    // Check if assignment is still active
    const now = new Date();
    if (submission.assignment.dueAt < now) {
      throw new ForbiddenException('Ödev teslim tarihi geçmiş');
    }

    const { textMd, attachmentsJson, status } = updateSubmissionDto;

    if (textMd !== undefined) submission.textMd = textMd;
    if (attachmentsJson !== undefined) submission.attachmentsJson = attachmentsJson;
    if (status !== undefined) {
      submission.status = status;
      if (status === SubmissionStatus.SUBMITTED) {
        submission.submittedAt = now;
      }
    }

    return this.submissionRepository.save(submission);
  }

  async remove(id: number, currentUser: User): Promise<void> {
    // Only students can delete their own submissions
    if (currentUser.role !== UserRole.STUDENT) {
      throw new ForbiddenException('Sadece öğrenciler teslim silebilir');
    }

    const submission = await this.findOne(id, currentUser);

    // Check ownership
    if (submission.studentId !== currentUser.student?.id) {
      throw new ForbiddenException('Bu teslimi silme yetkiniz yok');
    }

    // Check if assignment is still active
    const now = new Date();
    if (submission.assignment.dueAt < now) {
      throw new ForbiddenException('Ödev teslim tarihi geçmiş');
    }

    await this.submissionRepository.remove(submission);
  }

  async acknowledgeAssignment(ackAssignmentDto: AckAssignmentDto, currentUser: User): Promise<ParentAck> {
    // Only parents can acknowledge assignments
    if (currentUser.role !== UserRole.PARENT) {
      throw new ForbiddenException('Sadece veliler ödev onaylayabilir');
    }

    if (!currentUser.parent) {
      throw new ForbiddenException('Veli profili bulunamadı');
    }

    const { assignmentId } = ackAssignmentDto;

    const assignment = await this.assignmentRepository.findOne({
      where: { id: assignmentId },
      relations: ['targets', 'class'],
    });

    if (!assignment) {
      throw new NotFoundException('Ödev bulunamadı');
    }

    // Check if parent has children who have access to this assignment
    const hasAccess = await this.checkParentAssignmentAccess(assignment, currentUser.parent.id);
    if (!hasAccess) {
      throw new ForbiddenException('Bu ödeve erişim yetkiniz yok');
    }

    // Check if acknowledgment already exists
    const existingAck = await this.parentAckRepository.findOne({
      where: { assignmentId, parentId: currentUser.parent.id },
    });

    if (existingAck) {
      throw new ConflictException('Bu ödevi zaten onaylamışsınız');
    }

    const ack = this.parentAckRepository.create({
      assignmentId,
      parentId: currentUser.parent.id,
    });

    return this.parentAckRepository.save(ack);
  }

  async getParentAcks(currentUser: User): Promise<ParentAck[]> {
    // Only parents can see their acknowledgments
    if (currentUser.role !== UserRole.PARENT) {
      throw new ForbiddenException('Sadece veliler onaylarını görebilir');
    }

    if (!currentUser.parent) {
      return [];
    }

    return this.parentAckRepository.find({
      where: { parentId: currentUser.parent.id },
      relations: ['assignment', 'assignment.creatorTeacher', 'assignment.creatorTeacher.user'],
      order: { ackAt: 'DESC' },
    });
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

  private async checkParentAccess(submission: Submission, parentUserId: number): Promise<boolean> {
    const result = await this.submissionRepository.query(`
      SELECT 1 FROM submissions s
      INNER JOIN student_parents sp ON sp.studentId = s.studentId
      WHERE s.id = $1 AND sp.parentId IN (
        SELECT p.id FROM parents p WHERE p.userId = $2
      )
      LIMIT 1
    `, [submission.id, parentUserId]);

    return result.length > 0;
  }

  private async checkParentAssignmentAccess(assignment: Assignment, parentId: number): Promise<boolean> {
    const result = await this.assignmentRepository.query(`
      SELECT 1 FROM assignments a
      LEFT JOIN assignment_targets at ON at.assignmentId = a.id
      LEFT JOIN student_parents sp ON sp.studentId = at.studentId OR sp.studentId IN (
        SELECT e.studentId FROM enrollments e WHERE e.classId = a.classId
      )
      WHERE a.id = $1 AND sp.parentId = $2
      LIMIT 1
    `, [assignment.id, parentId]);

    return result.length > 0;
  }
}

import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, MoreThanOrEqual, LessThanOrEqual } from 'typeorm';
import {
  User,
  UserRole,
  Assignment,
  Submission,
  SubmissionStatus,
  ParentAck,
  Class,
  Enrollment
} from '../../entities';
import { AssignmentReportDto } from './dto/assignment-report.dto';

export interface AssignmentStats {
  totalAssignments: number;
  submittedAssignments: number;
  pendingAssignments: number;
  overdueAssignments: number;
  submissionRate: number;
  overdueRate: number;
}

export interface ClassReport {
  classId: number;
  className: string;
  totalStudents: number;
  totalAssignments: number;
  submittedAssignments: number;
  pendingAssignments: number;
  overdueAssignments: number;
  submissionRate: number;
  parentAckRate: number;
}

export interface StudentReport {
  studentId: number;
  studentName: string;
  totalAssignments: number;
  submittedAssignments: number;
  pendingAssignments: number;
  overdueAssignments: number;
  submissionRate: number;
  parentAckCount: number;
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Assignment)
    private assignmentRepository: Repository<Assignment>,
    @InjectRepository(Submission)
    private submissionRepository: Repository<Submission>,
    @InjectRepository(ParentAck)
    private parentAckRepository: Repository<ParentAck>,
    @InjectRepository(Class)
    private classRepository: Repository<Class>,
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
  ) {}

  async getAssignmentStats(currentUser: User, filters?: AssignmentReportDto): Promise<AssignmentStats> {
    let whereCondition: any = {};

    // Apply filters
    if (filters) {
      if (filters.classId) {
        whereCondition.classId = filters.classId;
      }
      if (filters.startDate && filters.endDate) {
        whereCondition.createdAt = Between(new Date(filters.startDate), new Date(filters.endDate));
      }
    }

    // Apply user-specific filters
    if (currentUser.role === UserRole.TEACHER) {
      if (currentUser.teacher?.id) {
        whereCondition.creatorTeacherId = currentUser.teacher.id;
      } else {
        // Teacher not found, return empty stats
        return {
          totalAssignments: 0,
          submittedAssignments: 0,
          pendingAssignments: 0,
          overdueAssignments: 0,
          submissionRate: 0,
          overdueRate: 0,
        };
      }
    } else if (currentUser.role === UserRole.STUDENT) {
      // Students can only see assignments they're targeted to
      const studentId = currentUser.student?.id;
      if (!studentId) {
        // Student not found, return empty stats
        return {
          totalAssignments: 0,
          submittedAssignments: 0,
          pendingAssignments: 0,
          overdueAssignments: 0,
          submissionRate: 0,
          overdueRate: 0,
        };
      }

      try {
        const assignments = await this.assignmentRepository.query(`
          SELECT DISTINCT a.id
          FROM assignments a
          LEFT JOIN assignment_targets at ON at."assignmentId" = a.id
          LEFT JOIN classes c ON c.id = a.classId
          LEFT JOIN enrollments e ON e.classId = c.id
          WHERE (at."studentId" = $1 OR e."studentId" = $1)
          AND a."visibilityScope" IN ('selected_students', 'class')
        `, [studentId]);

        if (assignments.length === 0) {
          return {
            totalAssignments: 0,
            submittedAssignments: 0,
            pendingAssignments: 0,
            overdueAssignments: 0,
            submissionRate: 0,
            overdueRate: 0,
          };
        }

        whereCondition.id = assignments.map(a => a.id);
      } catch (error) {
        console.error('Error fetching student assignments:', error);
        return {
          totalAssignments: 0,
          submittedAssignments: 0,
          pendingAssignments: 0,
          overdueAssignments: 0,
          submissionRate: 0,
          overdueRate: 0,
        };
      }
    }

    // Get total assignments
    const totalAssignments = await this.assignmentRepository.count({
      where: whereCondition,
    });

    if (totalAssignments === 0) {
      return {
        totalAssignments: 0,
        submittedAssignments: 0,
        pendingAssignments: 0,
        overdueAssignments: 0,
        submissionRate: 0,
        overdueRate: 0,
      };
    }

    // Get submissions count
    const submissions = await this.submissionRepository.query(`
      SELECT
        COUNT(CASE WHEN s.status = 'submitted' THEN 1 END) as submitted,
        COUNT(CASE WHEN s.status = 'pending' OR s.status IS NULL THEN 1 END) as pending,
        COUNT(CASE WHEN s.submittedAt > a.dueAt THEN 1 END) as overdue
      FROM assignments a
      LEFT JOIN submissions s ON s."assignmentId" = a.id
      WHERE a.id IN (
        SELECT id FROM assignments WHERE ${Object.keys(whereCondition).length > 0 ? Object.keys(whereCondition).map(key => `${key} = ?`).join(' AND ') : '1=1'}
      )
    `, Object.values(whereCondition));

    const submittedAssignments = parseInt(submissions[0]?.submitted || '0');
    const pendingAssignments = parseInt(submissions[0]?.pending || '0');
    const overdueAssignments = parseInt(submissions[0]?.overdue || '0');

    const submissionRate = (submittedAssignments / totalAssignments) * 100;
    const overdueRate = (overdueAssignments / totalAssignments) * 100;

    return {
      totalAssignments,
      submittedAssignments,
      pendingAssignments,
      overdueAssignments,
      submissionRate: Math.round(submissionRate * 100) / 100,
      overdueRate: Math.round(overdueRate * 100) / 100,
    };
  }

  async getClassReports(currentUser: User, filters?: AssignmentReportDto): Promise<ClassReport[]> {
    if (currentUser.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Sadece öğretmenler sınıf raporlarını görebilir');
    }

    // Get classes owned by teacher
    let classesQuery = this.classRepository
      .createQueryBuilder('class')
      .where('class.teacherId = :teacherId', { teacherId: currentUser.teacher?.id });

    if (filters?.classId) {
      classesQuery = classesQuery.andWhere('class.id = :classId', { classId: filters.classId });
    }

    const classes = await classesQuery.getMany();

    const reports: ClassReport[] = [];

    for (const classEntity of classes) {
      // Get student count for this class
      const studentCount = await this.enrollmentRepository.count({
        where: { classId: classEntity.id },
      });

      // Get assignment stats for this class
      const assignmentStats = await this.getAssignmentStats(currentUser, {
        ...filters,
        classId: classEntity.id,
      });

      // Get parent acknowledgment rate
      const parentAckStats = await this.parentAckRepository.query(`
        SELECT COUNT(DISTINCT pa.id) as ackCount
        FROM assignments a
        LEFT JOIN parent_acks pa ON pa."assignmentId" = a.id
        WHERE a.classId = $1 OR a.id IN (
          SELECT at."assignmentId"
          FROM assignment_targets at
          INNER JOIN enrollments e ON e."studentId" = at."studentId"
          WHERE e.classId = $1
        )
      `, [classEntity.id]);

      const ackCount = parseInt(parentAckStats[0]?.ackCount || '0');
      const parentAckRate = studentCount > 0 ? (ackCount / studentCount) * 100 : 0;

      reports.push({
        classId: classEntity.id,
        className: classEntity.name,
        totalStudents: studentCount,
        totalAssignments: assignmentStats.totalAssignments,
        submittedAssignments: assignmentStats.submittedAssignments,
        pendingAssignments: assignmentStats.pendingAssignments,
        overdueAssignments: assignmentStats.overdueAssignments,
        submissionRate: assignmentStats.submissionRate,
        parentAckRate: Math.round(parentAckRate * 100) / 100,
      });
    }

    return reports;
  }

  async getStudentReports(currentUser: User, classId?: number): Promise<StudentReport[]> {
    if (currentUser.role !== UserRole.TEACHER) {
      throw new ForbiddenException('Sadece öğretmenler öğrenci raporlarını görebilir');
    }

    // Get students in teacher's classes
    let studentsQuery = this.enrollmentRepository
      .createQueryBuilder('enrollment')
      .leftJoinAndSelect('enrollment.student', 'student')
      .leftJoinAndSelect('student.user', 'user')
      .innerJoin('enrollment.class', 'class')
      .where('class.teacherId = :teacherId', { teacherId: currentUser.teacher?.id });

    if (classId) {
      studentsQuery = studentsQuery.andWhere('enrollment.classId = :classId', { classId });
    }

    const enrollments = await studentsQuery.getMany();

    const reports: StudentReport[] = [];

    for (const enrollment of enrollments) {
      const student = enrollment.student;

      // Get assignments for this student
      const assignments = await this.assignmentRepository.query(`
        SELECT DISTINCT a.id, a.title, a.dueAt
        FROM assignments a
        LEFT JOIN assignment_targets at ON at."assignmentId" = a.id
        LEFT JOIN classes c ON c.id = a.classId
        LEFT JOIN enrollments e ON e.classId = c.id
        WHERE (at."studentId" = $1 OR e."studentId" = $1)
        AND a.creatorTeacherId = $2
        AND a."visibilityScope" IN ('selected_students', 'class')
      `, [student.id, currentUser.teacher?.id]);

      const totalAssignments = assignments.length;

      if (totalAssignments === 0) {
        reports.push({
          "studentId": student.id,
          studentName: student.user.name,
          totalAssignments: 0,
          submittedAssignments: 0,
          pendingAssignments: 0,
          overdueAssignments: 0,
          submissionRate: 0,
          parentAckCount: 0,
        });
        continue;
      }

      // Get submission stats
      const submissionStats = await this.submissionRepository.query(`
        SELECT
          COUNT(CASE WHEN s.status = 'submitted' THEN 1 END) as submitted,
          COUNT(CASE WHEN s.status = 'pending' OR s.status IS NULL THEN 1 END) as pending,
          COUNT(CASE WHEN s.submittedAt > a.dueAt THEN 1 END) as overdue
        FROM assignments a
        LEFT JOIN submissions s ON s."assignmentId" = a.id AND s."studentId" = $1
        WHERE a.id IN (${assignments.map(a => a.id).join(',')})
      `, [student.id]);

      const submittedAssignments = parseInt(submissionStats[0]?.submitted || '0');
      const pendingAssignments = parseInt(submissionStats[0]?.pending || '0');
      const overdueAssignments = parseInt(submissionStats[0]?.overdue || '0');

      // Get parent acknowledgment count
      const parentAckCount = await this.parentAckRepository.count({
        where: {
          assignment: { id: assignments.map(a => a.id) },
          parent: { students: { id: student.id } },
        },
      });

      const submissionRate = (submittedAssignments / totalAssignments) * 100;

      reports.push({
        "studentId": student.id,
        studentName: student.user.name,
        totalAssignments,
        submittedAssignments,
        pendingAssignments,
        overdueAssignments,
        submissionRate: Math.round(submissionRate * 100) / 100,
        parentAckCount,
      });
    }

    return reports;
  }

  async getOverdueAssignments(currentUser: User): Promise<any[]> {
    const now = new Date();

    let whereCondition: any = {
      dueAt: LessThanOrEqual(now),
    };

    if (currentUser.role === UserRole.TEACHER) {
      whereCondition.creatorTeacherId = currentUser.teacher?.id;
    }

    const overdueAssignments = await this.assignmentRepository.find({
      where: whereCondition,
      relations: ['creatorTeacher', 'creatorTeacher.user', 'class', 'targets', 'targets.student', 'targets.student.user'],
      order: { dueAt: 'ASC' },
    });

    // Get submission status for each assignment
    const assignmentsWithStatus: any[] = [];

    for (const assignment of overdueAssignments) {
      const submissions = await this.submissionRepository.find({
        where: { assignmentId: assignment.id },
        relations: ['student', 'student.user'],
      });

      const submittedCount = submissions.filter(s => s.status === SubmissionStatus.SUBMITTED).length;
      const totalTargets = assignment.visibilityScope === 'class'
        ? assignment.class?.students?.length || 0
        : assignment.targets?.length || 0;

      assignmentsWithStatus.push({
        ...assignment,
        submittedCount,
        totalTargets,
        pendingCount: totalTargets - submittedCount,
        submissions,
      });
    }

    return assignmentsWithStatus;
  }

  async getUpcomingAssignments(currentUser: User, days: number = 7): Promise<any[]> {
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(now.getDate() + days);

    let whereCondition: any = {
      dueAt: Between(now, futureDate),
    };

    if (currentUser.role === UserRole.TEACHER) {
      whereCondition.creatorTeacherId = currentUser.teacher?.id;
    }

    return this.assignmentRepository.find({
      where: whereCondition,
      relations: ['creatorTeacher', 'creatorTeacher.user', 'class'],
      order: { dueAt: 'ASC' },
    });
  }
}

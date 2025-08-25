import { Controller, Get, Query, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { AssignmentReportDto } from './dto/assignment-report.dto';
import { JwtAuthGuard, Roles, RolesGuard } from '../auth';
import { User, UserRole } from '../../entities';

@Controller('reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('assignments/stats')
  async getAssignmentStats(
    @Request() req: any,
    @Query() filters: AssignmentReportDto,
  ) {
    const currentUser = req.user as User;
    return this.reportsService.getAssignmentStats(currentUser, filters);
  }

  @Get('classes')
  @Roles(UserRole.TEACHER)
  async getClassReports(
    @Request() req: any,
    @Query() filters: AssignmentReportDto,
  ) {
    const currentUser = req.user as User;
    return this.reportsService.getClassReports(currentUser, filters);
  }

  @Get('students')
  @Roles(UserRole.TEACHER)
  async getStudentReports(
    @Request() req: any,
    @Query('classId') classId?: number,
  ) {
    const currentUser = req.user as User;
    return this.reportsService.getStudentReports(currentUser, classId);
  }

  @Get('assignments/overdue')
  async getOverdueAssignments(@Request() req: any) {
    const currentUser = req.user as User;
    return this.reportsService.getOverdueAssignments(currentUser);
  }

  @Get('assignments/upcoming')
  async getUpcomingAssignments(
    @Request() req: any,
    @Query('days', ParseIntPipe) days: number = 7,
  ) {
    const currentUser = req.user as User;
    return this.reportsService.getUpcomingAssignments(currentUser, days);
  }

  @Get('dashboard')
  async getDashboardStats(@Request() req: any) {
    const currentUser = req.user as User;

    const [assignmentStats, overdueAssignments, upcomingAssignments] = await Promise.all([
      this.reportsService.getAssignmentStats(currentUser),
      this.reportsService.getOverdueAssignments(currentUser),
      this.reportsService.getUpcomingAssignments(currentUser, 3),
    ]);

    return {
      assignmentStats,
      overdueAssignmentsCount: overdueAssignments.length,
      upcomingAssignmentsCount: upcomingAssignments.length,
      recentOverdue: overdueAssignments.slice(0, 5),
      recentUpcoming: upcomingAssignments.slice(0, 5),
    };
  }
}

import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { SubmissionsService } from './submissions.service';
import { CreateSubmissionDto } from './dto/create-submission.dto';
import { UpdateSubmissionDto } from './dto/update-submission.dto';
import { AckAssignmentDto } from './dto/ack-assignment.dto';
import { JwtAuthGuard, Roles, RolesGuard } from '../auth';
import { User, UserRole } from '../../entities';

@Controller('submissions')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  @Post('assignments/:assignmentId')
  @Roles(UserRole.STUDENT)
  async create(
    @Param('assignmentId', ParseIntPipe) assignmentId: number,
    @Body() createSubmissionDto: CreateSubmissionDto,
    @Request() req: any,
  ) {
    const currentUser = req.user as User;
    return this.submissionsService.create(assignmentId, createSubmissionDto, currentUser);
  }

  @Get()
  async findAll(@Request() req: any) {
    const currentUser = req.user as User;
    return this.submissionsService.findAll(currentUser);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    const currentUser = req.user as User;
    return this.submissionsService.findOne(id, currentUser);
  }

  @Patch(':id')
  @Roles(UserRole.STUDENT)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateSubmissionDto: UpdateSubmissionDto,
    @Request() req: any,
  ) {
    const currentUser = req.user as User;
    return this.submissionsService.update(id, updateSubmissionDto, currentUser);
  }

  @Delete(':id')
  @Roles(UserRole.STUDENT)
  async remove(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    const currentUser = req.user as User;
    await this.submissionsService.remove(id, currentUser);
    return { message: 'Teslim başarıyla silindi' };
  }

  @Post('acknowledge')
  @Roles(UserRole.PARENT)
  async acknowledgeAssignment(@Body() ackAssignmentDto: AckAssignmentDto, @Request() req: any) {
    const currentUser = req.user as User;
    return this.submissionsService.acknowledgeAssignment(ackAssignmentDto, currentUser);
  }

  @Get('parent/acknowledgments')
  @Roles(UserRole.PARENT)
  async getParentAcks(@Request() req: any) {
    const currentUser = req.user as User;
    return this.submissionsService.getParentAcks(currentUser);
  }
}

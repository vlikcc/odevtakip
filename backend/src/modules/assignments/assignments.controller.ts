import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, ParseIntPipe, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { AssignmentsService } from './assignments.service';
import { CreateAssignmentDto } from './dto/create-assignment.dto';
import { UpdateAssignmentDto } from './dto/update-assignment.dto';
import { JwtAuthGuard, Roles, RolesGuard } from '../auth';
import { User, UserRole } from '../../entities';
import { Express } from 'express';

@Controller('assignments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AssignmentsController {
  constructor(private readonly assignmentsService: AssignmentsService) {}

  @Post()
  @Roles(UserRole.TEACHER)
  async create(@Body() createAssignmentDto: CreateAssignmentDto, @Request() req: any) {
    const currentUser = req.user as User;
    return this.assignmentsService.create(createAssignmentDto, currentUser);
  }

  @Get()
  async findAll(@Request() req: any) {
    const currentUser = req.user as User;
    return this.assignmentsService.findAll(currentUser);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    const currentUser = req.user as User;
    return this.assignmentsService.findOne(id, currentUser);
  }

  @Patch(':id')
  @Roles(UserRole.TEACHER)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAssignmentDto: UpdateAssignmentDto,
    @Request() req: any,
  ) {
    const currentUser = req.user as User;
    return this.assignmentsService.update(id, updateAssignmentDto, currentUser);
  }

  @Delete(':id')
  @Roles(UserRole.TEACHER)
  async remove(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    const currentUser = req.user as User;
    await this.assignmentsService.remove(id, currentUser);
    return { message: 'Ödev başarıyla silindi' };
  }

  @Post('upload-files')
  @Roles(UserRole.TEACHER)
  @UseInterceptors(FilesInterceptor('files', 10))
  async uploadFiles(@UploadedFiles() files: any[]) {
    // TODO: Implement file upload logic
    // - Validate file types and sizes
    // - Upload to storage (S3, local, etc.)
    // - Return file URLs

    return {
      message: 'Dosya yükleme henüz implement edilmedi',
      files: files?.map(file => ({
        originalName: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
      })) || [],
    };
  }
}

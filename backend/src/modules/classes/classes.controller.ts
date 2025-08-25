import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { ClassesService } from './classes.service';
import { CreateClassDto } from './dto/create-class.dto';
import { UpdateClassDto } from './dto/update-class.dto';
import { AddStudentDto } from './dto/add-student.dto';
import { JwtAuthGuard, Roles, RolesGuard } from '../auth';
import { User, UserRole } from '../../entities';

@Controller('classes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ClassesController {
  constructor(private readonly classesService: ClassesService) {}

  @Post()
  @Roles(UserRole.TEACHER)
  async create(@Body() createClassDto: CreateClassDto, @Request() req: any) {
    const currentUser = req.user as User;
    return this.classesService.create(createClassDto, currentUser);
  }

  @Get()
  async findAll(@Request() req: any) {
    const currentUser = req.user as User;
    return this.classesService.findAll(currentUser);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    const currentUser = req.user as User;
    return this.classesService.findOne(id, currentUser);
  }

  @Patch(':id')
  @Roles(UserRole.TEACHER)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateClassDto: UpdateClassDto,
    @Request() req: any,
  ) {
    const currentUser = req.user as User;
    return this.classesService.update(id, updateClassDto, currentUser);
  }

  @Delete(':id')
  @Roles(UserRole.TEACHER)
  async remove(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    const currentUser = req.user as User;
    await this.classesService.remove(id, currentUser);
    return { message: 'Sınıf başarıyla silindi' };
  }

  @Post(':id/students')
  @Roles(UserRole.TEACHER)
  async addStudents(
    @Param('id', ParseIntPipe) id: number,
    @Body() addStudentDto: AddStudentDto,
    @Request() req: any,
  ) {
    const currentUser = req.user as User;
    return this.classesService.addStudents(id, addStudentDto, currentUser);
  }

  @Delete(':id/students/:studentId')
  @Roles(UserRole.TEACHER)
  async removeStudent(
    @Param('id', ParseIntPipe) classId: number,
    @Param('studentId', ParseIntPipe) studentId: number,
    @Request() req: any,
  ) {
    const currentUser = req.user as User;
    return this.classesService.removeStudent(classId, studentId, currentUser);
  }
}

import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard, Roles, RolesGuard } from '../auth';
import { User, UserRole } from '../../entities';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles(UserRole.TEACHER)
  async create(@Body() createUserDto: CreateUserDto, @Request() req: any) {
    const currentUser = req.user as User;
    return this.usersService.create(createUserDto, currentUser);
  }

  @Get()
  async findAll(@Request() req: any) {
    const currentUser = req.user as User;
    return this.usersService.findAll(currentUser);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @Request() req: any,
  ) {
    const currentUser = req.user as User;
    return this.usersService.update(id, updateUserDto, currentUser);
  }

  @Delete(':id')
  @Roles(UserRole.TEACHER)
  async remove(@Param('id', ParseIntPipe) id: number, @Request() req: any) {
    const currentUser = req.user as User;
    await this.usersService.remove(id, currentUser);
    return { message: 'Kullanıcı başarıyla silindi' };
  }

  @Get('teacher/:teacherId/students')
  @Roles(UserRole.TEACHER)
  async getStudentsByTeacher(@Param('teacherId', ParseIntPipe) teacherId: number) {
    return this.usersService.getStudentsByTeacher(teacherId);
  }

  @Get('teacher/:teacherId/parents')
  @Roles(UserRole.TEACHER)
  async getParentsByTeacher(@Param('teacherId', ParseIntPipe) teacherId: number) {
    return this.usersService.getParentsByTeacher(teacherId);
  }
}

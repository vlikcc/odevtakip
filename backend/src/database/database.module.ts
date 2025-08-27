import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  User,
  Teacher,
  Student,
  Parent,
  Class,
  Enrollment,
  StudentParent,
  Assignment,
  AssignmentTarget,
  Submission,
  ParentAck,
  Notification,
  AuditLog
} from '../entities';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: 'localhost',
        port: 5432,
        username: 'postgres',
        password: '', // veya şifrenizi buraya yazın
        database: 'odev_takip',
        entities: [
          User,
          Teacher,
          Student,
          Parent,
          Class,
          Enrollment,
          StudentParent,
          Assignment,
          AssignmentTarget,
          Submission,
          ParentAck,
          Notification,
          AuditLog
        ],
        synchronize: true,
        logging: false,
        ssl: false,
        migrations: ['src/migrations/*.ts'],
        migrationsRun: false,
      }),
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}


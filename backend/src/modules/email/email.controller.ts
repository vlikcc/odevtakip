import { Controller, Get, Post, Body, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { EmailService } from './email.service';
import { JwtAuthGuard, Roles, RolesGuard } from '../auth';
import { UserRole } from '../../entities';

@Controller('email')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Get('test')
  @Roles(UserRole.TEACHER)
  @HttpCode(HttpStatus.OK)
  async testConnection() {
    const isConnected = await this.emailService.testEmailConnection();
    return {
      success: isConnected,
      message: isConnected ? 'E-posta bağlantısı başarılı' : 'E-posta bağlantısı başarısız',
    };
  }

  @Post('test-send')
  @Roles(UserRole.TEACHER)
  @HttpCode(HttpStatus.OK)
  async testSend(@Body() body: { email: string; subject?: string; message?: string }) {
    const { email, subject = 'Test E-postası', message = 'Bu bir test e-postasıdır.' } = body;

    const template = {
      subject,
      html: `<h2>Test E-postası</h2><p>${message}</p>`,
      text: message,
    };

    const success = await this.emailService.sendEmail(email, template);

    return {
      success,
      message: success ? 'Test e-postası gönderildi' : 'Test e-postası gönderilemedi',
    };
  }
}

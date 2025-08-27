import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, Assignment, Notification, NotificationStatus } from '../../entities';

export interface EmailTemplate {
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  private readonly logger = new Logger(EmailService.name);

  constructor(
    private configService: ConfigService,
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
  ) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('EMAIL_HOST', 'smtp.gmail.com'),
      port: this.configService.get<number>('EMAIL_PORT', 587),
      secure: false, // true for 465, false for other ports
      auth: {
        user: this.configService.get<string>('EMAIL_USER'),
        pass: this.configService.get<string>('EMAIL_PASS'),
      },
    });
  }

  async sendEmail(to: string, template: EmailTemplate): Promise<boolean> {
    try {
      const fromEmail = this.configService.get<string>('EMAIL_FROM') ||
                       this.configService.get<string>('EMAIL_USER', 'noreply@example.com');

      const mailOptions = {
        from: fromEmail,
        to,
        subject: template.subject,
        html: template.html,
        text: template.text,
      };

      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent successfully: ${info.messageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Email sending failed: ${error.message}`);
      return false;
    }
  }

  async sendAssignmentNotification(
    user: User,
    assignment: Assignment,
    type: 'created' | 'reminder' | 'due_soon',
  ): Promise<boolean> {
    const template = this.getAssignmentTemplate(user, assignment, type);
    const success = await this.sendEmail(user.email, template);

    // Log notification
    await this.notificationRepository.save({
      userId: user.id,
      type: `assignment_${type}`,
      payloadJson: {
        assignmentId: assignment.id,
        assignmentTitle: assignment.title,
        dueAt: assignment.dueAt,
      },
      status: success ? NotificationStatus.SENT : NotificationStatus.FAILED,
      sentAt: success ? new Date() : undefined,
    });

    return success;
  }

  async sendSubmissionNotification(
    user: User,
    assignment: Assignment,
    studentName: string,
    type: 'submitted' | 'late',
  ): Promise<boolean> {
    const template = this.getSubmissionTemplate(user, assignment, studentName, type);
    const success = await this.sendEmail(user.email, template);

    // Log notification
    await this.notificationRepository.save({
      userId: user.id,
      type: `submission_${type}`,
      payloadJson: {
        assignmentId: assignment.id,
        assignmentTitle: assignment.title,
        studentName,
      },
      status: success ? NotificationStatus.SENT : NotificationStatus.FAILED,
      sentAt: success ? new Date() : undefined,
    });

    return success;
  }

  async sendParentAckNotification(
    user: User,
    assignment: Assignment,
    studentName: string,
  ): Promise<boolean> {
    const template = this.getParentAckTemplate(user, assignment, studentName);
    const success = await this.sendEmail(user.email, template);

    // Log notification
    await this.notificationRepository.save({
      userId: user.id,
      type: 'parent_ack',
      payloadJson: {
        assignmentId: assignment.id,
        assignmentTitle: assignment.title,
        studentName,
      },
      status: success ? NotificationStatus.SENT : NotificationStatus.FAILED,
      sentAt: success ? new Date() : undefined,
    });

    return success;
  }

  private getAssignmentTemplate(user: User, assignment: Assignment, type: string): EmailTemplate {
    const teacherName = assignment.creatorTeacher?.user?.name || 'Öğretmen';
    const dueDate = new Date(assignment.dueAt).toLocaleDateString('tr-TR');
    const dueTime = new Date(assignment.dueAt).toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    let subject = '';
    let content = '';

    switch (type) {
      case 'created':
        subject = `Yeni Ödev: ${assignment.title}`;
        content = `
          <h2>Sayın ${user.name},</h2>
          <p>Yeni bir ödev yayınlandı:</p>
          <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <h3>${assignment.title}</h3>
            ${assignment.subject ? `<p><strong>Konu:</strong> ${assignment.subject}</p>` : ''}
            ${assignment.bodyMd ? `<p><strong>Açıklama:</strong> ${assignment.bodyMd.replace(/\n/g, '<br>')}</p>` : ''}
            <p><strong>Öğretmen:</strong> ${teacherName}</p>
            <p><strong>Teslim Tarihi:</strong> ${dueDate} ${dueTime}</p>
          </div>
          <p>Ödevinizi zamanında teslim etmeniz önemle rica olunur.</p>
          <p>Saygılarımızla,<br>Ödev Takip Sistemi</p>
        `;
        break;

      case 'reminder':
        subject = `Ödev Hatırlatması: ${assignment.title}`;
        content = `
          <h2>Sayın ${user.name},</h2>
          <p>Aşağıdaki ödevin teslim tarihi yaklaşıyor:</p>
          <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #ffc107;">
            <h3>${assignment.title}</h3>
            <p><strong>Teslim Tarihi:</strong> ${dueDate} ${dueTime}</p>
            <p><strong>Kalan Süre:</strong> 1 gün</p>
          </div>
          <p>Ödevinizi zamanında teslim etmeniz önemle rica olunur.</p>
          <p>Saygılarımızla,<br>Ödev Takip Sistemi</p>
        `;
        break;

      case 'due_soon':
        subject = `Ödev Teslim Tarihi Yaklaşıyor: ${assignment.title}`;
        content = `
          <h2>Sayın ${user.name},</h2>
          <p>Aşağıdaki ödevin teslim tarihi bugün sona eriyor:</p>
          <div style="background-color: #f8d7da; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #dc3545;">
            <h3>${assignment.title}</h3>
            <p><strong>Teslim Tarihi:</strong> ${dueDate} ${dueTime}</p>
            <p><strong>Durum:</strong> Henüz teslim edilmedi</p>
          </div>
          <p>Ödevinizi en kısa sürede teslim etmeniz önemle rica olunur.</p>
          <p>Saygılarımızla,<br>Ödev Takip Sistemi</p>
        `;
        break;
    }

    return {
      subject,
      html: content,
      text: content.replace(/<[^>]*>/g, ''), // Remove HTML tags for text version
    };
  }

  private getSubmissionTemplate(user: User, assignment: Assignment, studentName: string, type: string): EmailTemplate {
    let subject = '';
    let content = '';

    switch (type) {
      case 'submitted':
        subject = `Ödev Teslim Edildi: ${assignment.title}`;
        content = `
          <h2>Sayın ${user.name},</h2>
          <p>Öğrenciniz <strong>${studentName}</strong> aşağıdaki ödevi teslim etti:</p>
          <div style="background-color: #d4edda; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #28a745;">
            <h3>${assignment.title}</h3>
            <p><strong>Öğrenci:</strong> ${studentName}</p>
            <p><strong>Teslim Zamanı:</strong> ${new Date().toLocaleString('tr-TR')}</p>
          </div>
          <p>Ödevi kontrol edebilirsiniz.</p>
          <p>Saygılarımızla,<br>Ödev Takip Sistemi</p>
        `;
        break;

      case 'late':
        subject = `Geç Ödev Teslimi: ${assignment.title}`;
        content = `
          <h2>Sayın ${user.name},</h2>
          <p>Öğrenciniz <strong>${studentName}</strong> aşağıdaki ödevi geç teslim etti:</p>
          <div style="background-color: #f8d7da; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #dc3545;">
            <h3>${assignment.title}</h3>
            <p><strong>Öğrenci:</strong> ${studentName}</p>
            <p><strong>Teslim Zamanı:</strong> ${new Date().toLocaleString('tr-TR')}</p>
            <p><strong>Durum:</strong> Geç Teslim</p>
          </div>
          <p>Ödevi kontrol edebilirsiniz.</p>
          <p>Saygılarımızla,<br>Ödev Takip Sistemi</p>
        `;
        break;
    }

    return {
      subject,
      html: content,
      text: content.replace(/<[^>]*>/g, ''),
    };
  }

  private getParentAckTemplate(user: User, assignment: Assignment, studentName: string): EmailTemplate {
    const subject = `Ödev Onaylandı: ${assignment.title}`;
    const content = `
      <h2>Sayın ${user.name},</h2>
      <p>Çocuğunuz <strong>${studentName}</strong> için aşağıdaki ödevi gördüğünüzü onayladınız:</p>
      <div style="background-color: #d1ecf1; padding: 15px; border-radius: 5px; margin: 15px 0; border-left: 4px solid #17a2b8;">
        <h3>${assignment.title}</h3>
        <p><strong>Çocuk:</strong> ${studentName}</p>
        <p><strong>Onay Zamanı:</strong> ${new Date().toLocaleString('tr-TR')}</p>
      </div>
      <p>Teşekkür ederiz.</p>
      <p>Saygılarımızla,<br>Ödev Takip Sistemi</p>
    `;

    return {
      subject,
      html: content,
      text: content.replace(/<[^>]*>/g, ''),
    };
  }

  async testEmailConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      this.logger.log('Email connection verified successfully');
      return true;
    } catch (error) {
      this.logger.error(`Email connection failed: ${error.message}`);
      return false;
    }
  }
}

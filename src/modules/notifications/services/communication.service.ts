import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import * as nodemailer from 'nodemailer';

@Injectable()
export class CommunicationService {
  private readonly logger = new Logger(CommunicationService.name);

  constructor(private readonly prisma: PrismaService) {}

  interpolate(template: string, vars: Record<string, any> = {}) {
    return String(template || '').replace(/\{\{(\w+)\}\}/g, (_, key) =>
      vars[key] == null ? '' : String(vars[key]),
    );
  }

  async getTemplate(companyId: string, key: string, channel: string) {
    return (this.prisma as any).messageTemplate.findFirst({
      where: { companyId, key, channel, isActive: true },
      orderBy: { version: 'desc' },
    });
  }

  async isInParentDnd(companyId: string, userId: string) {
    const parent = await (this.prisma as any).parent.findFirst({
      where: { companyId, userId },
      include: { communicationPreference: true },
    });
    const pref = parent?.communicationPreference;
    if (!pref?.doNotDisturbStart || !pref?.doNotDisturbEnd) return false;

    const now = new Date();
    const [sh, sm] = pref.doNotDisturbStart.split(':').map(Number);
    const [eh, em] = pref.doNotDisturbEnd.split(':').map(Number);
    const start = new Date(now);
    start.setHours(sh || 0, sm || 0, 0, 0);
    const end = new Date(now);
    end.setHours(eh || 0, em || 0, 0, 0);

    if (end >= start) return now >= start && now <= end;
    return now >= start || now <= end;
  }

  async sendEmail(
    companyId: string,
    to: string,
    subject: string,
    body: string,
  ) {
    const config = await (this.prisma as any).systemConfig.findUnique({
      where: { companyId },
    });
    const transporter = nodemailer.createTransport({
      host: config?.smtpHost || process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(config?.smtpPort || process.env.SMTP_PORT || 587),
      secure: false,
      auth: {
        user: config?.smtpUser || process.env.SMTP_USER,
        pass: config?.smtpPassword || process.env.SMTP_PASS,
      },
    });
    await transporter.sendMail({
      from: config?.smtpUser || process.env.SMTP_USER,
      to,
      subject,
      text: body,
      html: body,
    });
  }

  async sendSms(companyId: string, phone: string, message: string) {
    const config = await (this.prisma as any).systemConfig.findUnique({
      where: { companyId },
    });
    this.logger.log(
      `SMS dispatch [stub] company=${companyId} phone=${phone} key=${Boolean(config?.smsGatewayApiKey)}`,
    );
    return { ok: true, provider: 'sms-stub', message };
  }

  async sendPush(
    companyId: string,
    userId: string,
    title: string,
    body: string,
  ) {
    this.logger.log(`Push dispatch [stub] company=${companyId} user=${userId}`);
    return { ok: true, provider: 'fcm-apns-stub', title, body };
  }

  async sendWhatsApp(companyId: string, phone: string, message: string) {
    this.logger.log(
      `WhatsApp dispatch [stub] company=${companyId} phone=${phone}`,
    );
    return { ok: true, provider: 'whatsapp-stub', message };
  }
}

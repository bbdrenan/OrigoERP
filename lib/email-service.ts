/**
 * Email Service
 * Integração com Resend para envio de emails
 * 
 * INSTALAÇÃO NECESSÁRIA:
 * pnpm add resend
 * 
 * CONFIGURAÇÃO:
 * Adicione EXPO_PUBLIC_RESEND_API_KEY ao .env
 */

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

interface ConfirmationEmailData {
  email: string;
  name: string;
  confirmationLink: string;
}

interface PasswordResetEmailData {
  email: string;
  name: string;
  resetLink: string;
}

class EmailService {
  private apiKey: string;
  private apiUrl = 'https://api.resend.com/emails';
  private fromEmail = 'noreply@reluiz.app';

  constructor() {
    this.apiKey = process.env.EXPO_PUBLIC_RESEND_API_KEY || '';
  }

  /**
   * Enviar email de confirmação de registro
   */
  async sendConfirmationEmail(data: ConfirmationEmailData): Promise<void> {
    const html = this.getConfirmationEmailTemplate(data);
    await this.sendEmail({
      to: data.email,
      subject: 'Confirme seu email - ReLuiz Business',
      html,
    });
  }

  /**
   * Enviar email de recuperação de senha
   */
  async sendPasswordResetEmail(data: PasswordResetEmailData): Promise<void> {
    const html = this.getPasswordResetEmailTemplate(data);
    await this.sendEmail({
      to: data.email,
      subject: 'Recupere sua senha - ReLuiz Business',
      html,
    });
  }

  /**
   * Enviar email genérico
   */
  private async sendEmail(options: EmailOptions): Promise<void> {
    if (!this.apiKey) {
      console.warn('EXPO_PUBLIC_RESEND_API_KEY não configurada. Email não será enviado.');
      return;
    }

    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          from: this.fromEmail,
          to: options.to,
          subject: options.subject,
          html: options.html,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Erro ao enviar email: ${error.message}`);
      }
    } catch (error) {
      console.error('Erro ao enviar email:', error);
      throw error;
    }
  }

  /**
   * Template de email de confirmação
   */
  private getConfirmationEmailTemplate(data: ConfirmationEmailData): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #0a7ea4 0%, #0a7ea4 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; background: #0a7ea4; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
            .footer { text-align: center; font-size: 12px; color: #666; margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Bem-vindo ao ReLuiz Business!</h1>
            </div>
            <div class="content">
              <p>Olá ${data.name},</p>
              <p>Obrigado por se registrar no ReLuiz Business. Para confirmar seu email e ativar sua conta, clique no botão abaixo:</p>
              <center>
                <a href="${data.confirmationLink}" class="button">Confirmar Email</a>
              </center>
              <p>Ou copie e cole este link no seu navegador:</p>
              <p><small>${data.confirmationLink}</small></p>
              <p>Este link expira em 24 horas.</p>
              <p>Se você não criou esta conta, ignore este email.</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 ReLuiz Business. Todos os direitos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Template de email de recuperação de senha
   */
  private getPasswordResetEmailTemplate(data: PasswordResetEmailData): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #0a7ea4 0%, #0a7ea4 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; background: #0a7ea4; color: white; padding: 12px 30px; text-decoration: none; border-radius: 4px; margin: 20px 0; }
            .footer { text-align: center; font-size: 12px; color: #666; margin-top: 20px; }
            .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 10px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Recuperação de Senha</h1>
            </div>
            <div class="content">
              <p>Olá ${data.name},</p>
              <p>Recebemos uma solicitação para recuperar sua senha. Clique no botão abaixo para criar uma nova senha:</p>
              <center>
                <a href="${data.resetLink}" class="button">Recuperar Senha</a>
              </center>
              <p>Ou copie e cole este link no seu navegador:</p>
              <p><small>${data.resetLink}</small></p>
              <div class="warning">
                <strong>⚠️ Aviso de Segurança:</strong> Este link expira em 1 hora. Se você não solicitou a recuperação de senha, ignore este email e sua conta permanecerá segura.
              </div>
              <p>Nunca compartilhe este link com ninguém.</p>
            </div>
            <div class="footer">
              <p>&copy; 2026 ReLuiz Business. Todos os direitos reservados.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }
}

export const emailService = new EmailService();

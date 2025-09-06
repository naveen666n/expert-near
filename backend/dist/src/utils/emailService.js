"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
class EmailService {
    static transporter = nodemailer_1.default.createTransport({
        service: 'gmail',
        auth: {
            user: 'naveen64.n@gmail.com',
            pass: 'kxtj mdiu cdur mlpl'
        }
    });
    /**
     * Send OTP verification email
     */
    static async sendOTPEmail(email, otpCode, userName) {
        try {
            const mailOptions = {
                from: {
                    name: 'Expert Near',
                    address: 'naveen64.n@gmail.com'
                },
                to: email,
                subject: 'Email Verification - Expert Near',
                html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 28px;">Expert Near</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Premium Service Marketplace</p>
            </div>
            
            <div style="background: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <h2 style="color: #333; margin-bottom: 20px;">Email Verification Required</h2>
              
              ${userName ? `<p style="color: #666; font-size: 16px;">Hello ${userName},</p>` : ''}
              
              <p style="color: #666; font-size: 16px; line-height: 1.5;">
                Thank you for registering with Expert Near! To complete your account setup, please verify your email address using the OTP code below:
              </p>
              
              <div style="text-align: center; margin: 30px 0;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; font-size: 32px; font-weight: bold; padding: 20px 40px; border-radius: 10px; display: inline-block; letter-spacing: 5px;">
                  ${otpCode}
                </div>
              </div>
              
              <p style="color: #666; font-size: 14px; line-height: 1.5;">
                <strong>Important:</strong>
                <br>• This OTP is valid for 10 minutes only
                <br>• Don't share this code with anyone
                <br>• If you didn't request this verification, please ignore this email
              </p>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
                <p style="color: #999; font-size: 12px;">
                  This is an automated email from Expert Near. Please do not reply to this email.
                </p>
              </div>
            </div>
          </div>
        `
            };
            await this.transporter.sendMail(mailOptions);
            console.log(`✅ OTP email sent successfully to ${email}`);
        }
        catch (error) {
            console.error('❌ Failed to send OTP email:', error);
            throw new Error('Failed to send verification email');
        }
    }
    /**
     * Send welcome email after successful verification
     */
    static async sendWelcomeEmail(email, userName, userRole) {
        try {
            const mailOptions = {
                from: {
                    name: 'Expert Near',
                    address: 'naveen64.n@gmail.com'
                },
                to: email,
                subject: 'Welcome to Expert Near! 🎉',
                html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 28px;">🎉 Welcome to Expert Near!</h1>
              <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">Your account is now active</p>
            </div>
            
            <div style="background: white; padding: 40px; border-radius: 0 0 10px 10px; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
              <h2 style="color: #333; margin-bottom: 20px;">Hello ${userName}! 👋</h2>
              
              <p style="color: #666; font-size: 16px; line-height: 1.5;">
                Congratulations! Your ${userRole} account has been successfully verified and is now active. You can now access all the features of our premium platform.
              </p>
              
              <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <h3 style="color: #333; margin-top: 0;">What's next?</h3>
                <ul style="color: #666; line-height: 1.6;">
                  ${userRole === 'expert' ? `
                    <li>Complete your expert profile</li>
                    <li>Set your service offerings</li>
                    <li>Upload portfolio and certifications</li>
                    <li>Start receiving booking requests</li>
                  ` : `
                    <li>Browse expert services in your area</li>
                    <li>Book premium services</li>
                    <li>Rate and review experts</li>
                    <li>Manage your bookings</li>
                  `}
                </ul>
              </div>
              
              <div style="text-align: center; margin: 30px 0;">
                <a href="http://localhost:3001" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; padding: 15px 30px; border-radius: 25px; font-weight: bold; display: inline-block;">
                  Get Started →
                </a>
              </div>
              
              <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; text-align: center;">
                <p style="color: #999; font-size: 12px;">
                  Welcome to the Expert Near community! If you have any questions, feel free to contact our support team.
                </p>
              </div>
            </div>
          </div>
        `
            };
            await this.transporter.sendMail(mailOptions);
            console.log(`✅ Welcome email sent successfully to ${email}`);
        }
        catch (error) {
            console.error('❌ Failed to send welcome email:', error);
            // Don't throw error for welcome email as it's not critical
        }
    }
    /**
     * Test email configuration
     */
    static async testEmailConfig() {
        try {
            await this.transporter.verify();
            console.log('✅ Email configuration is valid');
            return true;
        }
        catch (error) {
            console.error('❌ Email configuration failed:', error);
            return false;
        }
    }
}
exports.EmailService = EmailService;
//# sourceMappingURL=emailService.js.map
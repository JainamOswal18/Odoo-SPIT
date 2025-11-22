import nodemailer from 'nodemailer';
import { emailConfig, isEmailConfigured } from '../config/email.js';
import { isDevelopment } from '../config/env.js';

// Create reusable transporter
let transporter = null;

const createTransporter = () => {
  if (!transporter && isEmailConfigured()) {
    transporter = nodemailer.createTransport({
      host: emailConfig.host,
      port: emailConfig.port,
      secure: emailConfig.secure,
      auth: emailConfig.auth,
    });
  }
  return transporter;
};

/**
 * Send OTP email to user
 * @param {string} email - Recipient email address
 * @param {string} otpCode - OTP code to send
 * @returns {Promise<void>}
 */
export const sendOTPEmail = async (email, otpCode) => {
  // If email is not configured, log to console in development
  if (!isEmailConfigured()) {
    if (isDevelopment) {
      console.log(`📧 [DEV MODE] OTP for ${email}: ${otpCode}`);
      return;
    }
    throw new Error('Email service is not configured');
  }

  const transporter = createTransporter();

  const mailOptions = {
    from: `"${emailConfig.from.name}" <${emailConfig.from.address}>`,
    to: email,
    subject: 'Your OTP Code - StockMaster',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background-color: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
          .otp-box { background-color: #fff; border: 2px dashed #4F46E5; padding: 20px; text-align: center; margin: 20px 0; border-radius: 5px; }
          .otp-code { font-size: 32px; font-weight: bold; color: #4F46E5; letter-spacing: 5px; }
          .warning { color: #dc2626; font-size: 14px; margin-top: 20px; }
          .footer { text-align: center; margin-top: 20px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>StockMaster</h1>
          </div>
          <div class="content">
            <h2>Password Reset Request</h2>
            <p>Hello,</p>
            <p>You requested to reset your password. Use the following OTP code to complete the process:</p>
            
            <div class="otp-box">
              <div class="otp-code">${otpCode}</div>
            </div>
            
            <p><strong>This OTP will expire in 10 minutes.</strong></p>
            
            <div class="warning">
              <p>⚠️ If you didn't request this password reset, please ignore this email or contact support if you have concerns.</p>
            </div>
            
            <p>Best regards,<br>The StockMaster Team</p>
          </div>
          <div class="footer">
            <p>This is an automated email, please do not reply.</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `
      StockMaster - Password Reset Request
      
      Hello,
      
      You requested to reset your password. Use the following OTP code to complete the process:
      
      OTP Code: ${otpCode}
      
      This OTP will expire in 10 minutes.
      
      If you didn't request this password reset, please ignore this email or contact support if you have concerns.
      
      Best regards,
      The StockMaster Team
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ OTP email sent successfully to ${email}`);
  } catch (error) {
    console.error(`❌ Error sending OTP email to ${email}:`, error.message);
    throw new Error('Failed to send OTP email');
  }
};

/**
 * Send welcome email to new user
 * @param {string} email - Recipient email address
 * @param {string} name - User's name
 * @returns {Promise<void>}
 */
export const sendWelcomeEmail = async (email, name) => {
  if (!isEmailConfigured()) {
    if (isDevelopment) {
      console.log(`📧 [DEV MODE] Welcome email for ${email}`);
      return;
    }
    return; // Don't throw error for welcome emails
  }

  const transporter = createTransporter();

  const mailOptions = {
    from: `"${emailConfig.from.name}" <${emailConfig.from.address}>`,
    to: email,
    subject: 'Welcome to StockMaster!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
          .content { background-color: #f9f9f9; padding: 30px; border-radius: 0 0 5px 5px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to StockMaster! 🎉</h1>
          </div>
          <div class="content">
            <h2>Hello ${name}!</h2>
            <p>Thank you for registering with StockMaster. We're excited to have you on board!</p>
            <p>You can now start managing your inventory efficiently with our platform.</p>
            <p>Best regards,<br>The StockMaster Team</p>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Welcome to StockMaster!\n\nHello ${name}!\n\nThank you for registering with StockMaster. We're excited to have you on board!\n\nYou can now start managing your inventory efficiently with our platform.\n\nBest regards,\nThe StockMaster Team`,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`✅ Welcome email sent to ${email}`);
  } catch (error) {
    console.error(`❌ Error sending welcome email to ${email}:`, error.message);
    // Don't throw error for welcome emails - it's not critical
  }
};

export default {
  sendOTPEmail,
  sendWelcomeEmail,
};

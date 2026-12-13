const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

const hasSmtpConfig = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const createTransporter = () => {
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465;

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

/**
 * Send a 6-digit password setup/reset OTP to the user's email.
 * Falls back to logging the OTP in non-production environments when SMTP is not configured.
 */
const sendPasswordOtpEmail = async ({ to, name, otp, purpose = 'reset' }) => {
  const subject =
    purpose === 'setup'
      ? 'Set Your Hostel Mess Account Password (OTP)'
      : 'Reset Your Hostel Mess Account Password (OTP)';

  const greetingName = name || 'User';
  const text = [
    `Hello ${greetingName},`,
    '',
    purpose === 'setup'
      ? 'Your Wisdom Homes Hostel Mess account has been created.'
      : 'We received a request to reset your Wisdom Homes Hostel Mess password.',
    `Your one-time verification code (OTP) is: ${otp}`,
    '',
    'This code expires in 10 minutes. Use it on the Set / Forgot Password page to set your password.',
    'If you did not request this, you can safely ignore this email.',
  ].join('\n');

  if (!hasSmtpConfig()) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SMTP is not configured for sending OTP emails');
    }

    logger.info(`[DEV EMAIL OTP] To: ${to} | Purpose: ${purpose} | OTP: ${otp}`);
    return { delivered: false, mode: 'dev-log' };
  }

  const transporter = createTransporter();
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
  });

  logger.info(`Password OTP email sent to ${to} (${purpose})`);
  return { delivered: true, mode: 'smtp' };
};

module.exports = {
  sendPasswordOtpEmail,
  hasSmtpConfig,
};


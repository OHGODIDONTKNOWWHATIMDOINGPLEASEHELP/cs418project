// server/src/mailer.js
import nodemailer from 'nodemailer';

let transporter;
let usingEthereal = false;

async function getTransporter() {
  if (transporter) return transporter;

  const useEthereal = process.env.USE_ETHEREAL === '1' ||
    !process.env.SMTP_HOST || !process.env.SMTP_PORT;

  if (useEthereal) {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: { user: testAccount.user, pass: testAccount.pass }
    });
    usingEthereal = true;
  } else {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465, // true for 465, false otherwise
      auth: (process.env.SMTP_USER || process.env.SMTP_PASS)
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined
    });
  }
  return transporter;
}

export async function sendMail(to, subject, html) {
  try {
    const tx = await getTransporter();
    const from = process.env.MAIL_FROM || 'no-reply@example.com';
    const info = await tx.sendMail({ from, to, subject, html });
    if (usingEthereal) {
      console.log('[MAIL PREVIEW]:', nodemailer.getTestMessageUrl(info));
    } else {
      console.log('[MAIL SENT]:', to, '|', subject);
    }
  } catch (e) {
    console.warn('[MAIL ERROR]:', e.message);
    if (process.env.NODE_ENV === 'production') throw e; // in dev, don’t crash
  }
}

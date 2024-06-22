import nodemailer from 'nodemailer';
import config from '../../../config';

export async function sendEmail(to: string, html: string) {
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // Use `true` for port 465, `false` for all other ports
    auth: {
      user: config.email,
      pass: config.pass,
    },
  });

  await transporter.sendMail({
    from: config.email, // sender address
    to, // list of receivers
    subject: 'Reset Password Link', // Subject line
    html, // html body
  });
}

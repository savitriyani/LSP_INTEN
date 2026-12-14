const nodemailer = require('nodemailer');
const { getSettings } = require('./db');
function adminRecipient(){return process.env.ADMIN_NOTIFICATION_EMAIL || getSettings().admin_notification_email || '';}
function isConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && adminRecipient());
}
function transporter() {
  if (!isConfigured()) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || 'false') === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    connectionTimeout: 12000,
    greetingTimeout: 12000,
    socketTimeout: 15000
  });
}
async function sendApplicationNotice({referenceCode,scheme,createdAt}) {
  const mailer = transporter();
  if (!mailer) return {sent:false,reason:'SMTP belum dikonfigurasi'};
  await mailer.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: adminRecipient(),
    subject: `Pendaftaran uji kompetensi baru · ${referenceCode}`,
    text: `Ada pendaftaran baru di website LSP INTEN.\n\nNomor referensi: ${referenceCode}\nSkema: ${scheme}\nDiterima: ${createdAt}\n\nMasuk ke panel admin untuk meninjau data dan dokumen.\n${process.env.APP_BASE_URL || ''}/admin`
  });
  return {sent:true};
}
module.exports = { isConfigured, sendApplicationNotice };

// email.js
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD
  }
});

export async function sendVerificationEmail(email, token) {
  const link = `${process.env.DOMAIN}/verify.html?token=${token}`;

  return transporter.sendMail({
    from: `"Aviator Predictor" <${process.env.GMAIL_USER}>`,
    to: email,
    subject: "Verify Your Email",
    html: `
      <h3>Verify Your Account</h3>
      <p>Click the link to verify:</p>
      <a href="${link}">${link}</a>
    `
  });
}

export async function sendUnsubscribeEmail(email, token) {
  const link = `${process.env.DOMAIN}/unsubscribe?token=${token}`;

  return transporter.sendMail({
    from: `"Aviator Predictor" <${process.env.GMAIL_USER}>`,
    to: email,
    subject: "Unsubscribe Link",
    html: `<p>Click to unsubscribe:</p><a href="${link}">${link}</a>`
  });
}

import nodemailer from "nodemailer";

export async function sendWelcomeEmail(email) {
  const testAccount = await nodemailer.createTestAccount();

  const transporter = nodemailer.createTransport({
    host: testAccount.smtp.host,
    port: testAccount.smtp.port,
    secure: testAccount.smtp.secure,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass,
    },
  });

  const info = await transporter.sendMail({
    from: `"StarLog" <${testAccount.user}>`,
    to: email,
    subject: "Welcome to StarLog",
    text: "Thanks for creating a StarLog account.",
    html: "<p>Thanks for creating a StarLog account.</p>",
  });

  console.log("Welcome email preview:", nodemailer.getTestMessageUrl(info));
}

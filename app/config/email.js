const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async (to, subject, html) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    };
    
    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: ', info.messageId);
    return true;
  } catch (error) {
    console.error('Error sending email: ', error);
    return false;
  }
};

const sendWelcomeEmail = async (email, username, password, role) => {
  const subject = 'Welcome to Assignment 2 Application';
  const html = `
    <h2>Welcome ${username}!</h2>
    <p>Your account has been created successfully with role: <strong>${role}</strong></p>
    <p>Your login credentials:</p>
    <p><strong>Email:</strong> ${email}</p>
    <p><strong>Password:</strong> ${password}</p>
    <p>Please change your password after first login.</p>
    <br>
    <p>Best regards,</p>
    <p>Assignment 2 Team</p>
  `;
  
  return await sendEmail(email, subject, html);
};

module.exports = {
  sendEmail,
  sendWelcomeEmail,
};

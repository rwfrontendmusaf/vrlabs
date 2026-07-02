import nodemailer from 'nodemailer'

function sendEmail({ to, subject, text }) {
    const transporter = nodemailer.createTransport({
        service: process.env.EMAIL_HOST,
        port: 587 || process.env.EMAIL_PORT,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    })
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to,
        subject,
        text,
    }

    return transporter.sendMail(mailOptions);
}


export default sendEmail;


const nodemailer = require("nodemailer");


const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    requireTLS: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});


// Verify Gmail connection
const verifyEmailConnection = async () => {
    try {
        await transporter.verify();
        console.log("Gmail email service connected successfully!");
    } catch (error) {
        console.error("Gmail email service connection failed:", error.message);
    }
};

// Send a normal email
const sendEmail = async ({ to, subject, html, text }) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
        throw new Error("Email configuration is missing.");
    }

    return transporter.sendMail({
        from: `"${process.env.EMAIL_FROM_NAME || "Geeta Gurukul"}" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html
    });
};

// Send OTP email
const sendOTPEmail = async (email, otp, purpose = "verification") => {
    let subject;
    let heading;
    let message;

    if (purpose === "verification") {
        subject = "Verify Your Email - Geeta Gurukul";
        heading = "Email Verification";
        message = "Use the OTP below to verify your email address.";
    } else if (purpose === "reset") {
        subject = "Password Reset OTP - Geeta Gurukul";
        heading = "Password Reset";
        message = "Use the OTP below to reset your password.";
    } else {
        throw new Error("Invalid email OTP purpose.");
    }

    return sendEmail({
        to: email,
        subject,
        text: `${message} Your OTP is ${otp}. It expires in 5 minutes.`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 550px; margin: auto; padding: 25px; color: #333;">
                <h2 style="color: #b8860b;">Geeta Gurukul</h2>
                <h3>${heading}</h3>
                <p>${message}</p>
                <div style="background: #f8f3e8; padding: 18px; text-align: center; border-radius: 8px;">
                    <h1 style="letter-spacing: 8px; color: #8b6914;">${otp}</h1>
                </div>
                <p>This OTP is valid for <strong>5 minutes</strong>.</p>
                <p>Do not share this code with anyone.</p>
                <p>If you did not request this code, please ignore this email.</p>
                <strong>Geeta Gurukul Team</strong>
            </div>
        `
    });
};

module.exports = {
    sendEmail,
    sendOTPEmail,
    verifyEmailConnection
};

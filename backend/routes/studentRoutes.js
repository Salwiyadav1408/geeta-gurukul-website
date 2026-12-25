
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const router = express.Router();

const Student = require("../models/Student");
const { protect } = require("../middleware/authMiddleware");
const { protectStudent } = require("../middleware/studentAuthMiddleware");

const { sendOTPEmail } = require("../services/emailService");

const {
    generateOTP,
    hashOTP,
    getOTPExpiry,
    isOTPExpired,
    verifyOTP
} = require("../services/otpService");


// ======================================
// STUDENT REGISTRATION
// POST /api/students/register
// ======================================

router.post("/register", async (req, res) => {
    try {
        const { fullName, email, phone, password } = req.body || {};

        if (!fullName || !email || !phone || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            typeof phone !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid input."
            });
        }

        const cleanName = fullName.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = phone.trim();

        if (cleanName.length < 2 || cleanName.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Name must contain 2 to 100 characters."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email."
            });
        }

        if (!/^\+?[0-9\s()-]{8,20}$/.test(cleanPhone)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid phone number."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        const existingStudent = await Student.findOne({
            email: cleanEmail
        });

        if (existingStudent) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists. Please log in or request a new OTP."
            });
        }

        const otp = generateOTP();

        const student = await Student.create({
            fullName: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            password,
            course: "Geeta Gurukul Online Program",

            emailVerified: false,
            phoneVerified: false,

            emailOtpHash: hashOTP(otp),
            emailOtpExpires: getOTPExpiry(),
            emailOtpAttempts: 0,
            emailOtpLastSentAt: new Date()
        });

        try {
            await sendOTPEmail(cleanEmail, otp, "verification");
        } catch (emailError) {
            console.error("Registration OTP email error:", emailError.message);

            return res.status(201).json({
                success: true,
                message: "Your account has been created, but the verification email could not be sent. Please request a new OTP.",
                emailVerificationRequired: true,
                student: {
                    fullName: student.fullName,
                    email: student.email
                }
            });
        }

        return res.status(201).json({
            success: true,
            message: "Registration successful! Please check your email for the verification OTP.",
            emailVerificationRequired: true,
            student: {
                fullName: student.fullName,
                email: student.email
            }
        });

    } catch (error) {
        console.error("Student registration error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Registration failed. Please try again."
        });
    }
});


// ======================================
// VERIFY EMAIL OTP
// POST /api/students/verify-email
// ======================================

router.post("/verify-email", async (req, res) => {
    try {
        const { email, otp } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof otp !== "string" ||
            !/^\d{6}$/.test(otp)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email and 6-digit OTP."
            });
        }

        const student = await Student.findOne({
            email: email.trim().toLowerCase()
        }).select(
            "+emailOtpHash +emailOtpExpires +emailOtpAttempts"
        );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student account not found."
            });
        }

        if (student.emailVerified === true) {
            return res.status(400).json({
                success: false,
                message: "Email is already verified."
            });
        }

        if (!student.emailOtpHash || isOTPExpired(student.emailOtpExpires)) {
            return res.status(400).json({
                success: false,
                message: "OTP has expired. Please request a new OTP."
            });
        }

        if ((student.emailOtpAttempts || 0) >= 5) {
            return res.status(429).json({
                success: false,
                message: "Maximum OTP attempts reached. Please request a new OTP."
            });
        }

        const isValid = verifyOTP(otp, student.emailOtpHash);

        if (!isValid) {
            student.emailOtpAttempts =
                (student.emailOtpAttempts || 0) + 1;

            await student.save();

            const remaining = 5 - student.emailOtpAttempts;

            return res.status(400).json({
                success: false,
                message: remaining > 0
                    ? `Incorrect OTP. ${remaining} attempts remaining.`
                    : "Maximum OTP attempts reached. Please request a new OTP.",
                attemptsRemaining: remaining
            });
        }

        student.emailVerified = true;

        student.emailOtpHash = undefined;
        student.emailOtpExpires = undefined;
        student.emailOtpAttempts = 0;
        student.emailOtpLastSentAt = undefined;

        await student.save();

        return res.status(200).json({
            success: true,
            message: "Email verified successfully! You can now log in.",
            emailVerified: true
        });

    } catch (error) {
        console.error("Email verification error:", error);

        return res.status(500).json({
            success: false,
            message: "Email verification failed. Please try again."
        });
    }
});


// ======================================
// RESEND EMAIL OTP
// POST /api/students/resend-email-otp
// ======================================

router.post("/resend-email-otp", async (req, res) => {
    try {
        const { email } = req.body || {};

        if (typeof email !== "string" || !email.trim()) {
            return res.status(400).json({
                success: false,
                message: "Email is required."
            });
        }

        const student = await Student.findOne({
            email: email.trim().toLowerCase()
        }).select(
            "+emailOtpHash +emailOtpExpires +emailOtpAttempts +emailOtpLastSentAt"
        );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student account not found. Please register first."
            });
        }

        if (student.emailVerified === true) {
            return res.status(400).json({
                success: false,
                message: "Your email is already verified."
            });
        }

        // 60-second resend cooldown
        if (student.emailOtpLastSentAt) {
            const elapsed =
                Date.now() - new Date(student.emailOtpLastSentAt).getTime();

            if (elapsed < 60000) {
                const waitSeconds = Math.ceil((60000 - elapsed) / 1000);

                return res.status(429).json({
                    success: false,
                    message: `Please wait ${waitSeconds} seconds before requesting another OTP.`,
                    retryAfter: waitSeconds
                });
            }
        }

        const otp = generateOTP();

        student.emailOtpHash = hashOTP(otp);
        student.emailOtpExpires = getOTPExpiry();
        student.emailOtpAttempts = 0;
        student.emailOtpLastSentAt = new Date();

        await student.save();

        try {
            await sendOTPEmail(student.email, otp, "verification");
        } catch (emailError) {
            console.error("Resend OTP email error:", emailError.message);

            return res.status(500).json({
                success: false,
                message: "Unable to send OTP email. Please try again later."
            });
        }

        return res.status(200).json({
            success: true,
            message: "A new verification OTP has been sent to your email."
        });

    } catch (error) {
        console.error("Resend OTP error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to resend OTP. Please try again."
        });
    }
});


// ======================================
// STUDENT LOGIN
// POST /api/students/login
// ======================================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const student = await Student.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (
            !student ||
            !student.password ||
            student.accountStatus !== "active"
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password. Existing accounts may need password setup."
            });
        }

        // New accounts must verify their email first.
        // Older accounts without this field remain accessible.
        if (student.emailVerified === false) {
            return res.status(403).json({
                success: false,
                emailVerificationRequired: true,
                message: "Please verify your email before logging in."
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            student.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                id: student._id.toString(),
                role: "student"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            student: {
                fullName: student.fullName,
                email: student.email,
                phone: student.phone,
                course: student.course,
                enrollmentStatus: student.enrollmentStatus,
                incomeTarget: student.incomeTarget,
                currentMonthlyIncome: student.currentMonthlyIncome,
                incomeTargetStatus: student.incomeTargetStatus
            }
        });

    } catch (error) {
        console.error("Student login error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });
    }
});


// ======================================
// STUDENT PROFILE
// GET /api/students/me
// ======================================

router.get("/me", protectStudent, async (req, res) => {
    try {
        const student = req.student;

        return res.status(200).json({
            success: true,
            student: {
                fullName: student.fullName,
                email: student.email,
                phone: student.phone,
                course: student.course,
                enrollmentStatus: student.enrollmentStatus,
                incomeTarget: student.incomeTarget,
                currentMonthlyIncome: student.currentMonthlyIncome,
                incomeTargetStatus: student.incomeTargetStatus,
                successFeeAmount: student.successFeeAmount,
                successFeeStatus: student.successFeeStatus
            }
        });

    } catch (error) {
        console.error("Student profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch profile."
        });
    }
});


// ======================================
// ADMIN: GET ALL STUDENTS
// GET /api/students
// ======================================

router.get("/", protect, async (req, res) => {
    try {
        const students = await Student.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: students.length,
            students
        });

    } catch (error) {
        console.error("Fetch students error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch students."
        });
    }
});


// ======================================
// ADMIN: GET ONE STUDENT
// GET /api/students/:id
// ======================================

router.get("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID."
            });
        }

        const student = await Student.findById(req.params.id)
            .select("-password");

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        return res.status(200).json({
            success: true,
            student
        });

    } catch (error) {
        console.error("Fetch student error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch student."
        });
    }
});


// ======================================
// ADMIN: UPDATE STUDENT
// PUT /api/students/:id
// ======================================

router.put("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID."
            });
        }

        const allowedFields = [
            "fullName",
            "email",
            "phone",
            "course",
            "registrationStatus",
            "enrollmentStatus",
            "accountStatus"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (updates.email) {
            updates.email = updates.email.trim().toLowerCase();

            const duplicate = await Student.findOne({
                email: updates.email,
                _id: { $ne: req.params.id }
            });

            if (duplicate) {
                return res.status(409).json({
                    success: false,
                    message: "Another student already uses this email."
                });
            }
        }

        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        Object.assign(student, updates);
        await student.save();

        return res.status(200).json({
            success: true,
            message: "Student updated successfully.",
            student
        });

    } catch (error) {
        console.error("Update student error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update student."
        });
    }
});


// ======================================
// ADMIN: DELETE STUDENT
// DELETE /api/students/:id
// ======================================

router.delete("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID."
            });
        }

        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Student deleted successfully."
        });

    } catch (error) {
        console.error("Delete student error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete student."
        });
    }
});


module.exports = router;

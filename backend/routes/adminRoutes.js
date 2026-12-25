
const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Admin = require("../models/Admin");
const Student = require("../models/Student");
const { protect } = require("../middleware/authMiddleware");

// POST: Admin Login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        // Validate input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        if (
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid input format."
            });
        }

        // Find admin by email
        const admin = await Admin.findOne({
            email: email.trim().toLowerCase()
        }).select("+password");

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Check account status
        if (admin.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is inactive. Contact the administrator."
            });
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }
        if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is not configured.");

    return res.status(500).json({
        success: false,
        message: "Server authentication configuration error."
    });
}

        // Generate JWT token
        const token = jwt.sign(
            {
                id: admin._id,
                role: admin.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Admin login successful!",
            token,
            admin: {
                id: admin._id,
                fullName: admin.fullName,
                email: admin.email,
                role: admin.role
            }
        });

    } catch (error) {
        console.error("Admin login error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to process login."
        });
    }
});

// GET: Admin Dashboard Statistics
router.get("/dashboard/stats", protect, async (req, res) => {
    try {
        const totalStudents = await Student.countDocuments();

        const paidStudents = await Student.countDocuments({
            paymentStatus: "paid"
        });

        const pendingPayments = await Student.countDocuments({
            paymentStatus: "pending"
        });

        const enrolledStudents = await Student.countDocuments({
            enrollmentStatus: "enrolled"
        });

        return res.status(200).json({
            success: true,
            stats: {
                totalStudents,
                paidStudents,
                pendingPayments,
                enrolledStudents
            }
        });

    } catch (error) {
        console.error("Dashboard Stats Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch dashboard statistics."
        });
    }
});

module.exports = router;



const express = require("express");
const router = express.Router();

const {
    createPaymentOrder,
    verifyPayment
} = require("../controllers/paymentController");

const Payment = require("../models/Payment");

const { protectStudent } = require("../middleware/studentAuthMiddleware");
const { protect } = require("../middleware/authMiddleware");

// ======================================
// STUDENT PAYMENT ROUTES
// ======================================

// Create Razorpay order
router.post("/create-order", protectStudent, createPaymentOrder);

// Verify Razorpay payment
router.post("/verify", protectStudent, verifyPayment);

// ======================================
// ADMIN: GET ALL PAYMENT RECORDS
// GET /api/payments/admin/all
// ======================================

router.get("/admin/all", protect, async (req, res) => {
    try {
        const payments = await Payment.find()
            .populate("student", "fullName email phone")
            .populate("session", "title topic scheduledAt sessionFee")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: payments.length,
            payments
        });

    } catch (error) {
        console.error("Fetch admin payments error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch payment records."
        });
    }
});

module.exports = router;

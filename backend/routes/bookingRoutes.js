
const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const Booking = require("../models/Booking");
const Session = require("../models/Session");

const { protectStudent } = require("../middleware/studentAuthMiddleware");
const { protect } = require("../middleware/authMiddleware");

// STUDENT: BOOK A FREE SESSION
router.post("/:sessionId", protectStudent, async (req, res) => {
    try {
        const { sessionId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(sessionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid session ID."
            });
        }

        const session = await Session.findById(sessionId);

        if (!session || session.status !== "scheduled") {
            return res.status(404).json({
                success: false,
                message: "Session is unavailable."
            });
        }

        if (new Date(session.scheduledAt) <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "This session has already started."
            });
        }

        // Paid sessions must go through Razorpay
        if (session.accessType === "paid") {
            return res.status(402).json({
                success: false,
                requiresPayment: true,
                message: "Please complete payment to book this session."
            });
        }

        let booking = await Booking.findOne({
            student: req.student._id,
            session: sessionId
        });

        if (booking && booking.bookingStatus !== "cancelled") {
            return res.status(409).json({
                success: false,
                message: "You have already booked this session."
            });
        }

        if (booking) {
            booking.bookingStatus = "confirmed";
            booking.paymentStatus = "free";
            booking.payment = null;
            booking.bookedAt = new Date();
            await booking.save();
        } else {
            booking = await Booking.create({
                student: req.student._id,
                session: sessionId,
                bookingStatus: "confirmed",
                paymentStatus: "free"
            });
        }

        return res.status(201).json({
            success: true,
            message: "Session booked successfully.",
            booking
        });

    } catch (error) {
        console.error("Session booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to book this session."
        });
    }
});

// STUDENT: VIEW MY BOOKINGS
router.get("/my", protectStudent, async (req, res) => {
    try {
        const bookings = await Booking.find({
            student: req.student._id
        })
        .populate(
            "session",
            "title description topic scheduledAt durationMinutes status accessType sessionFee"
        )
        .sort({ bookedAt: -1 });

        return res.json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Fetch bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch your bookings."
        });
    }
});

// STUDENT: GET ZOOM JOIN LINK
router.get("/join/:sessionId", protectStudent, async (req, res) => {
    try {
        const { sessionId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(sessionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid session ID."
            });
        }

        const booking = await Booking.findOne({
            student: req.student._id,
            session: sessionId,
            bookingStatus: "confirmed",
            paymentStatus: { $in: ["paid", "free"] }
        });

        if (!booking) {
            return res.status(403).json({
                success: false,
                message: "You must book this session before joining."
            });
        }

        const session = await Session.findById(sessionId)
            .select("+zoomMeetingUrl");

        if (!session || session.status !== "scheduled") {
            return res.status(404).json({
                success: false,
                message: "This session is no longer available."
            });
        }

        if (!session.zoomMeetingUrl) {
            return res.status(404).json({
                success: false,
                message: "The Zoom meeting link has not been added yet."
            });
        }

        return res.json({
            success: true,
            zoomMeetingUrl: session.zoomMeetingUrl
        });

    } catch (error) {
        console.error("Zoom link error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve the Zoom meeting link."
        });
    }
});

// ADMIN: VIEW ALL BOOKINGS
router.get("/admin/all", protect, async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("student", "fullName email phone")
            .populate("session", "title scheduledAt status")
            .populate("payment", "amount status purpose")
            .sort({ bookedAt: -1 });

        return res.json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Admin bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch bookings."
        });
    }
});

module.exports = router;


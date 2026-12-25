
const Razorpay = require("razorpay");
const crypto = require("crypto");

const Student = require("../models/Student");
const Payment = require("../models/Payment");
const Session = require("../models/Session");
const Booking = require("../models/Booking");

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// ======================================
// CREATE RAZORPAY ORDER
// POST /api/payments/create-order
// ======================================

const createPaymentOrder = async (req, res) => {
    try {
        const { purpose, sessionId } = req.body;
        const studentId = req.student._id;

        console.log("Payment request:", { purpose, sessionId });

        let amount;
        let session = null;
        let description = "";

        // INDIVIDUAL ZOOM SESSION PAYMENT
        if (purpose === "zoom_session") {
            if (!sessionId) {
                return res.status(400).json({
                    success: false,
                    message: "Session ID is required."
                });
            }

            session = await Session.findById(sessionId);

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

            const existingBooking = await Booking.findOne({
                student: studentId,
                session: sessionId,
                bookingStatus: "confirmed"
            });

            if (existingBooking) {
                return res.status(409).json({
                    success: false,
                    message: "You have already booked this session."
                });
            }

            if (session.accessType !== "paid") {
                return res.status(400).json({
                    success: false,
                    message: "This session does not require payment."
                });
            }

            amount = Number(session.sessionFee);

            if (!Number.isFinite(amount) || amount <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "A valid session fee has not been configured."
                });
            }

            description = `Zoom session payment: ${session.title}`;
        }

        // CONDITIONAL ₹51,000 SUCCESS FEE
        else if (purpose === "success_fee") {
            const student = await Student.findById(studentId);

            if (!student || student.incomeTargetStatus !== "verified") {
                return res.status(403).json({
                    success: false,
                    message: "The income target must be verified before this fee becomes payable."
                });
            }

            amount = 51000;
            description = "Conditional success fee";
        }

        else {
            return res.status(400).json({
                success: false,
                message: "Invalid payment purpose."
            });
        }

        // CREATE RAZORPAY ORDER
        const order = await razorpay.orders.create({
            amount: Math.round(amount * 100),
            currency: "INR",
            receipt: `gg_${Date.now()}`
        });

        // SAVE PAYMENT RECORD
        const payment = await Payment.create({
            student: studentId,
            purpose,
            session: session ? session._id : null,
            amount,
            currency: "INR",
            razorpayOrderId: order.id,
            status: "created",
            description
        });

        return res.status(201).json({
            success: true,
            message: "Payment order created.",
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            paymentId: payment._id,
            keyId: process.env.RAZORPAY_KEY_ID
        });

    } catch (error) {
        console.error("Create payment order error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create payment order."
        });
    }
};


// ======================================
// VERIFY RAZORPAY PAYMENT
// POST /api/payments/verify
// ======================================

const verifyPayment = async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        if (
            !razorpay_order_id ||
            !razorpay_payment_id ||
            !razorpay_signature
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment verification details are incomplete."
            });
        }

        const payment = await Payment.findOne({
            razorpayOrderId: razorpay_order_id,
            student: req.student._id
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Payment record not found."
            });
        }

        if (payment.status === "paid") {
            return res.json({
                success: true,
                message: "Payment has already been verified."
            });
        }

        // VERIFY RAZORPAY SIGNATURE
        const generatedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest("hex");

        const received = Buffer.from(razorpay_signature, "hex");
        const expected = Buffer.from(generatedSignature, "hex");

        if (
            received.length !== expected.length ||
            !crypto.timingSafeEqual(received, expected)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment signature."
            });
        }

        // VERIFY PAYMENT DIRECTLY WITH RAZORPAY
        const razorpayPayment = await razorpay.payments.fetch(
            razorpay_payment_id
        );

        if (
            razorpayPayment.order_id !== razorpay_order_id ||
            razorpayPayment.status !== "captured" ||
            razorpayPayment.amount !== Math.round(payment.amount * 100) ||
            razorpayPayment.currency !== payment.currency
        ) {
            return res.status(400).json({
                success: false,
                message: "Payment is not captured or payment details do not match."
            });
        }

        // CHECK SESSION BEFORE CONFIRMING PAYMENT
        if (payment.purpose === "zoom_session") {
            const session = await Session.findById(payment.session);

            if (!session || session.status !== "scheduled") {
                return res.status(400).json({
                    success: false,
                    message: "The session is no longer available."
                });
            }

            // CREATE OR CONFIRM BOOKING
            await Booking.findOneAndUpdate(
                {
                    student: req.student._id,
                    session: payment.session
                },
                {
                    $set: {
                        payment: payment._id,
                        bookingStatus: "confirmed",
                        paymentStatus: "paid",
                        bookedAt: new Date()
                    }
                },
                {
                    new: true,
                    upsert: true,
                    runValidators: true
                }
            );
        }

        // MARK PAYMENT AS PAID AFTER VERIFICATION
        payment.razorpayPaymentId = razorpay_payment_id;
        payment.razorpaySignature = razorpay_signature;
        payment.status = "paid";
        payment.paidAt = new Date();

        await payment.save();

        return res.json({
            success: true,
            message: "Payment verified successfully.",
            purpose: payment.purpose,
            amount: payment.amount
        });

    } catch (error) {
        console.error("Payment verification error:", error);

        return res.status(500).json({
            success: false,
            message: "Payment verification failed."
        });
    }
};

module.exports = {
    createPaymentOrder,
    verifyPayment
};


const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
    {
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true
        },

        // Payment category
        purpose: {
            type: String,
            enum: ["zoom_access", "zoom_session", "success_fee"],
            required: true
        },

        // For payments linked to a particular Zoom session
        session: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Session",
            default: null
        },

        amount: {
            type: Number,
            required: true,
            min: 1
        },

        currency: {
            type: String,
            default: "INR"
        },

        razorpayOrderId: {
            type: String,
            unique: true,
            sparse: true
        },

        razorpayPaymentId: {
            type: String,
            default: null
        },

        razorpaySignature: {
            type: String,
            default: null
        },

        status: {
            type: String,
            enum: [
                "created",
                "pending",
                "paid",
                "failed",
                "refunded"
            ],
            default: "created"
        },

        paidAt: {
            type: Date,
            default: null
        },

        description: {
            type: String,
            trim: true,
            maxlength: 300
        }
    },
    {
        timestamps: true
    }
);

paymentSchema.index({ student: 1, createdAt: -1 });
paymentSchema.index({ student: 1, session: 1, purpose: 1 });

const Payment = mongoose.model("Payment", paymentSchema);

module.exports = Payment;

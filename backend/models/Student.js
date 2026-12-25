
// const mongoose = require("mongoose");

// const studentSchema = new mongoose.Schema(
//     {
//         fullName: {
//             type: String,
//             required: [true, "Student name is required"],
//             trim: true,
//             minlength: [2, "Name must contain at least 2 characters"],
//             maxlength: [100, "Name cannot exceed 100 characters"]
//         },

//         email: {
//             type: String,
//             required: [true, "Email is required"],
//             unique: true,
//             lowercase: true,
//             trim: true,
//             match: [
//                 /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
//                 "Please enter a valid email address"
//             ]
//         },

//         phone: {
//             type: String,
//             required: [true, "Phone number is required"],
//             trim: true,
//             match: [
//                 /^\+?[0-9\s()-]{8,20}$/,
//                 "Please enter a valid phone number"
//             ]
//         },

//         course: {
//             type: String,
//             required: true,
//             default: "Geeta Gurukul Online Program",
//             trim: true
//         },

//         registrationStatus: {
//             type: String,
//             enum: ["registered", "pending"],
//             default: "registered"
//         },

//         paymentStatus: {
//             type: String,
//             enum: ["pending", "paid", "failed", "refunded"],
//             default: "pending"
//         },

//         razorpayOrderId: {
//     type: String,
//     default: null
// },

// razorpayPaymentId: {
//     type: String,
//     default: null
// },

// amountPaid: {
//     type: Number,
//     default: 0
// },

// paidAt: {
//     type: Date,
//     default: null
// },

//         enrollmentStatus: {
//             type: String,
//             enum: ["not_enrolled", "enrolled", "completed", "cancelled"],
//             default: "not_enrolled"
//         },

//         accountStatus: {
//             type: String,
//             enum: ["active", "inactive", "blocked"],
//             default: "active"
//         }
//     },
//     {
//         timestamps: true
//     }
// );

// // Index for faster phone number searches
// studentSchema.index({ phone: 1 });

// const Student = mongoose.model("Student", studentSchema);

// module.exports = Student;


    const mongoose = require("mongoose");
    const bcrypt = require("bcryptjs");

    const studentSchema = new mongoose.Schema(
        {
            // STUDENT PERSONAL DETAILS
            fullName: {
                type: String,
                required: [true, "Student name is required"],
                trim: true,
                minlength: [2, "Name must contain at least 2 characters"],
                maxlength: [100, "Name cannot exceed 100 characters"]
            },

            email: {
                type: String,
                required: [true, "Email is required"],
                unique: true,
                lowercase: true,
                trim: true,
                match: [
                    /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    "Please enter a valid email address"
                ]
            },

            phone: {
                type: String,
                required: [true, "Phone number is required"],
                trim: true,
                match: [
                    /^\+?[0-9\s()-]{8,20}$/,
                    "Please enter a valid phone number"
                ]
            },


// ======================================
// EMAIL & PHONE VERIFICATION
// ======================================

// Existing accounts remain verified by default.
// New registrations will explicitly set these to false.
emailVerified: {
    type: Boolean,
    default: true
},

phoneVerified: {
    type: Boolean,
    default: true
},

// Email OTP
emailOtpHash: {
    type: String,
    select: false
},
emailOtpAttempts: {
    type: Number,
    default: 0,
    select: false
},

emailOtpExpires: {
    type: Date,
    select: false
},

emailOtpLastSentAt: {
    type: Date,
    select: false
},

// Mobile OTP
phoneOtpHash: {
    type: String,
    select: false
},

phoneOtpExpires: {
    type: Date,
    select: false
},

phoneOtpLastSentAt: {
    type: Date,
    select: false
},

// Forgot password OTP
resetOtpHash: {
    type: String,
    select: false
},

resetOtpExpires: {
    type: Date,
    select: false
},

resetOtpLastSentAt: {
    type: Date,
    select: false
},

            // STUDENT LOGIN PASSWORD
            password: {
                type: String,
                required: true,
                minlength: [8, "Password must contain at least 8 characters"],
                select: false
            },

            // COURSE DETAILS
            course: {
                type: String,
                required: true,
                default: "Geeta Gurukul Online Program",
                trim: true
            },

            registrationStatus: {
                type: String,
                enum: ["registered", "pending"],
                default: "registered"
            },

            enrollmentStatus: {
                type: String,
                enum: ["not_enrolled", "enrolled", "completed", "cancelled"],
                default: "not_enrolled"
            },

            accountStatus: {
                type: String,
                enum: ["active", "inactive", "blocked"],
                default: "active"
            },

            // INCOME TARGET TRACKING
            incomeTarget: {
                type: Number,
                default: 50000
            },

            currentMonthlyIncome: {
                type: Number,
                default: 0,
                min: 0
            },

            incomeTargetStatus: {
                type: String,
                enum: [
                    "not_started",
                    "in_progress",
                    "submitted_for_verification",
                    "verified",
                    "not_achieved"
                ],
                default: "not_started"
            },

            incomeVerificationDate: {
                type: Date,
                default: null
            },

            // SUCCESS-BASED FEE TRACKING
            successFeeAmount: {
                type: Number,
                default: 51000
            },

            zoomAccessStatus: {
        type: String,
        enum: ["not_paid", "paid", "revoked"],
        default: "not_paid"
    },

    zoomAccessPaidAt: {
        type: Date,
        default: null
    },

            // LEGACY PAYMENT FIELDS
            // Retained temporarily for compatibility with existing code.
            // We will migrate payments to a separate Payment model.

            paymentStatus: {
                type: String,
                enum: ["pending", "paid", "failed", "refunded"],
                default: "pending"
            },

            razorpayOrderId: {
                type: String,
                default: null
            },

            razorpayPaymentId: {
                type: String,
                default: null
            },

            amountPaid: {
                type: Number,
                default: 0
            },

            paidAt: {
                type: Date,
                default: null
            }
        },
        {
            timestamps: true
        }
    );

    // HASH PASSWORD BEFORE SAVING
    studentSchema.pre("save", async function () {
        if (!this.isModified("password")) {
            return;
        }

        this.password = await bcrypt.hash(this.password, 12);
    });

    // Never expose password in JSON responses
    studentSchema.set("toJSON", {
        transform: function (doc, ret) {
            delete ret.password;
            delete ret.__v;
            return ret;
        }
    });

    // INDEXES
    studentSchema.index({ phone: 1 });

    const Student = mongoose.model("Student", studentSchema);

    module.exports = Student;

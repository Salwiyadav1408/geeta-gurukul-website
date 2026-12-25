const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            trim: true,
            maxlength: 2000,
            default: ""
        },

        topic: {
            type: String,
            trim: true,
            default: ""
        },

        scheduledAt: {
            type: Date,
            required: true
        },

        durationMinutes: {
            type: Number,
            default: 60,
            min: 15
        },

        zoomMeetingUrl: {
            type: String,
            default: "",
            select: false
        },

        sessionFee: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: ["scheduled", "completed", "cancelled"],
            default: "scheduled"
        },

        accessType: {
            type: String,
            enum: ["paid", "free"],
            default: "paid"
        }
    },
    {
        timestamps: true
    }
);

sessionSchema.index({ scheduledAt: 1 });

const Session = mongoose.model("Session", sessionSchema);

module.exports = Session;
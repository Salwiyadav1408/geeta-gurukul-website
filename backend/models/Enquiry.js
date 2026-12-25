const mongoose = require("mongoose");

const enquirySchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        interest: {
            type: String,
            enum: [
                "Bhagavad Gita Learning",
                "Personal Development",
                "Yoga and Meditation",
                "Business and Skills",
                "Complete Program",
                "Other"
            ],
            default: "Complete Program"
        },

        message: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },

        source: {
            type: String,
            default: "Website"
        },

        enquiryStatus: {
            type: String,
            enum: ["new", "contacted", "interested", "converted", "not_interested"],
            default: "new"
        },

        adminNotes: {
            type: String,
            maxlength: 2000,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

enquirySchema.index({ createdAt: -1 });

const Enquiry = mongoose.model("Enquiry", enquirySchema);

module.exports = Enquiry;

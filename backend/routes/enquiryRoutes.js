const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const Enquiry = require("../models/Enquiry");
const { protect } = require("../middleware/authMiddleware");


// ======================================
// PUBLIC: SUBMIT ENQUIRY
// POST /api/enquiries
// ======================================

router.post("/", async (req, res) => {
    try {
        const { fullName, email, phone, interest, message } = req.body || {};

        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            typeof phone !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, email and phone are required."
            });
        }

        const cleanName = fullName.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPhone = phone.trim();

        if (cleanName.length < 2 || cleanName.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid name."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        if (!/^\+?[0-9\s()-]{8,20}$/.test(cleanPhone)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid phone number."
            });
        }

        const allowedInterests = [
            "Bhagavad Gita Learning",
            "Personal Development",
            "Yoga and Meditation",
            "Business and Skills",
            "Complete Program",
            "Other"
        ];

        const selectedInterest = allowedInterests.includes(interest)
            ? interest
            : "Complete Program";

        const enquiry = await Enquiry.create({
            fullName: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            interest: selectedInterest,
            message: typeof message === "string"
                ? message.trim().slice(0, 1000)
                : "",
            source: "Website"
        });

        return res.status(201).json({
            success: true,
            message: "Your enquiry has been submitted successfully!"
        });

    } catch (error) {
        console.error("Enquiry submission error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to submit enquiry. Please try again."
        });
    }
});


// ======================================
// ADMIN: GET ALL ENQUIRIES
// GET /api/enquiries
// ======================================

router.get("/", protect, async (req, res) => {
    try {
        const enquiries = await Enquiry.find()
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: enquiries.length,
            enquiries
        });

    } catch (error) {
        console.error("Fetch enquiries error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch enquiries."
        });
    }
});


// ======================================
// ADMIN: UPDATE ENQUIRY
// PUT /api/enquiries/:id
// ======================================

router.put("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry ID."
            });
        }

        const allowedFields = [
            "enquiryStatus",
            "adminNotes"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (
            updates.enquiryStatus &&
            !["new", "contacted", "interested", "converted", "not_interested"]
                .includes(updates.enquiryStatus)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry status."
            });
        }

        if (
            updates.adminNotes !== undefined &&
            typeof updates.adminNotes !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid admin notes."
            });
        }

        const enquiry = await Enquiry.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );

        if (!enquiry) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Enquiry updated successfully.",
            enquiry
        });

    } catch (error) {
        console.error("Update enquiry error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update enquiry."
        });
    }
});


// ======================================
// ADMIN: DELETE ENQUIRY
// DELETE /api/enquiries/:id
// ======================================

router.delete("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry ID."
            });
        }

        const enquiry = await Enquiry.findByIdAndDelete(req.params.id);

        if (!enquiry) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Enquiry deleted successfully."
        });

    } catch (error) {
        console.error("Delete enquiry error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete enquiry."
        });
    }
});


module.exports = router;
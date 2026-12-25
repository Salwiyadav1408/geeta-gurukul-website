
const express = require("express");
const router = express.Router();

const Session = require("../models/Session");
const { protect } = require("../middleware/authMiddleware");
const { protectStudent } = require("../middleware/studentAuthMiddleware");

const isValidUrl = (value) => {
    try {
        const url = new URL(value);
        return url.protocol === "https:" || url.protocol === "http:";
    } catch {
        return false;
    }
};

// ADMIN: CREATE SESSION
router.post("/", protect, async (req, res) => {
    try {
        const {
            title,
            description,
            topic,
            scheduledAt,
            durationMinutes,
            sessionFee,
            accessType,
            zoomMeetingUrl
        } = req.body || {};

        if (!title?.trim() || !scheduledAt || sessionFee === undefined) {
            return res.status(400).json({
                success: false,
                message: "Title, date and session fee are required."
            });
        }

        const date = new Date(scheduledAt);
        const fee = Number(sessionFee);
        const duration = Number(durationMinutes || 60);

        if (Number.isNaN(date.getTime()) || date <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid future session date."
            });
        }

        if (!Number.isFinite(fee) || fee < 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid session fee."
            });
        }

        if (!Number.isInteger(duration) || duration <= 0) {
            return res.status(400).json({
                success: false,
                message: "Duration must be a positive number of minutes."
            });
        }

        if (zoomMeetingUrl && !isValidUrl(zoomMeetingUrl)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid Zoom meeting URL."
            });
        }

        const session = await Session.create({
            title: title.trim(),
            description,
            topic,
            scheduledAt: date,
            durationMinutes: duration,
            sessionFee: fee,
            accessType: accessType || "paid",
            zoomMeetingUrl
        });

        return res.status(201).json({
            success: true,
            message: "Session created successfully.",
            session
        });

    } catch (error) {
        console.error("Create session error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to create session."
        });
    }
});

// STUDENT: VIEW UPCOMING SESSIONS
router.get("/", protectStudent, async (req, res) => {
    try {
        const sessions = await Session.find({
            status: "scheduled",
            scheduledAt: { $gte: new Date() }
        })
            .select("-zoomMeetingUrl")
            .sort({ scheduledAt: 1 });

        return res.status(200).json({
            success: true,
            count: sessions.length,
            sessions
        });

    } catch (error) {
        console.error("Fetch sessions error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch sessions."
        });
    }
});

// ADMIN: VIEW ALL SESSIONS
router.get("/admin/all", protect, async (req, res) => {
    try {
        const sessions = await Session.find()
            .sort({ scheduledAt: -1 })
            .select("+zoomMeetingUrl");

        return res.status(200).json({
            success: true,
            count: sessions.length,
            sessions
        });

    } catch (error) {
        console.error("Fetch all sessions error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch sessions."
        });
    }
});

// ADMIN: UPDATE SESSION
router.put("/:id", protect, async (req, res) => {
    try {
        const allowedFields = [
            "title",
            "description",
            "topic",
            "scheduledAt",
            "durationMinutes",
            "sessionFee",
            "status",
            "accessType",
            "zoomMeetingUrl"
        ];

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (updates.title !== undefined && !updates.title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Session title cannot be empty."
            });
        }

        if (updates.scheduledAt !== undefined) {
            const date = new Date(updates.scheduledAt);

            if (Number.isNaN(date.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid session date."
                });
            }

            updates.scheduledAt = date;
        }

        if (updates.sessionFee !== undefined) {
            updates.sessionFee = Number(updates.sessionFee);

            if (!Number.isFinite(updates.sessionFee) || updates.sessionFee < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid session fee."
                });
            }
        }

        if (updates.durationMinutes !== undefined) {
            updates.durationMinutes = Number(updates.durationMinutes);

            if (!Number.isInteger(updates.durationMinutes) || updates.durationMinutes <= 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid session duration."
                });
            }
        }

        if (updates.zoomMeetingUrl && !isValidUrl(updates.zoomMeetingUrl)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid Zoom meeting URL."
            });
        }

        const session = await Session.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        ).select("+zoomMeetingUrl");

        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Session not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Session updated successfully.",
            session
        });

    } catch (error) {
        console.error("Update session error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update session."
        });
    }
});

// ADMIN: DELETE SESSION
router.delete("/:id", protect, async (req, res) => {
    try {
        const session = await Session.findByIdAndDelete(req.params.id);

        if (!session) {
            return res.status(404).json({
                success: false,
                message: "Session not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Session deleted successfully."
        });

    } catch (error) {
        console.error("Delete session error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to delete session."
        });
    }
});

module.exports = router;

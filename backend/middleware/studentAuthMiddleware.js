const jwt = require("jsonwebtoken");
const Student = require("../models/Student");

const protectStudent = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Please log in."
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Only student tokens are accepted here
        if (decoded.role !== "student") {
            return res.status(403).json({
                success: false,
                message: "Student access only."
            });
        }

        const student = await Student.findById(decoded.id);

        if (!student || student.accountStatus !== "active") {
            return res.status(401).json({
                success: false,
                message: "Student account not found or inactive."
            });
        }

        req.student = student;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired login session."
        });
    }
};

module.exports = { protectStudent };
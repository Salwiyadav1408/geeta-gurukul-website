
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("./config/db");
const Admin = require("./models/Admin");

const updateAdmin = async () => {
    try {
        const name = process.env.ADMIN_NAME?.trim();
        const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error("Admin details are missing from .env");
        }

        if (password.length < 12) {
            throw new Error("Password must contain at least 12 characters.");
        }

        await connectDB();

        // Find existing superadmin accounts
        const admins = await Admin.find({ role: "superadmin" });

        if (admins.length !== 1) {
            throw new Error(
                `Expected exactly one superadmin, found ${admins.length}. No changes made.`
            );
        }

        const admin = admins[0];

        // Prevent email conflict with another account
        const emailExists = await Admin.findOne({
            email,
            _id: { $ne: admin._id }
        });

        if (emailExists) {
            throw new Error("This email already belongs to another admin.");
        }

        // Update existing account
        admin.fullName = name;
        admin.email = email;
        admin.password = await bcrypt.hash(password, 12);
        admin.accountStatus = "active";

        await admin.save();

        console.log("Admin account successfully updated!");
        console.log("Admin name:", admin.fullName);
        console.log("Admin email:", admin.email);
        console.log("Admin role:", admin.role);

    } catch (error) {
        console.error("Admin update failed:", error.message);
        process.exitCode = 1;

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

updateAdmin();

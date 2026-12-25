
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const connectDB = require("../config/db");
const Admin = require("../models/Admin");

const createAdmin = async () => {
    try {
        const adminName = process.env.ADMIN_NAME?.trim();
        const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminName || !adminEmail || !adminPassword) {
            throw new Error("Admin details are missing from .env");
        }

        if (adminPassword.length < 12) {
            throw new Error("Admin password must be at least 12 characters.");
        }

        await connectDB();

        const existingAdmin = await Admin.findOne({
            email: adminEmail
        });

        if (existingAdmin) {
            console.log("An admin with this email already exists.");
            return;
        }

        const hashedPassword = await bcrypt.hash(adminPassword, 12);

        await Admin.create({
            fullName: adminName,
            email: adminEmail,
            password: hashedPassword,
            role: "superadmin",
            accountStatus: "active"
        });

        console.log("Super Admin created successfully!");

    } catch (error) {
        console.error("Admin setup failed:", error.message);
        process.exitCode = 1;
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

createAdmin();

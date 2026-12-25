
// const dns = require("node:dns");
// dns.setServers(["8.8.8.8", "1.1.1.1"]);

// require("dotenv").config();

// const express = require("express");
// const cors = require("cors");
// const connectDB = require("./config/db");
// const connectDB = require("./config/db");
// const { verifyEmailConnection } = require("./services/emailService");


const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const path = require("node:path");
require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const connectDB = require("./config/db");
const { verifyEmailConnection } = require("./services/emailService");

const app = express();
app.set("trust proxy", 1);

// Trust proxy only when deployed behind a trusted reverse proxy.
// Configure appropriately with your hosting provider before deployment.

// Security headers
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            scriptSrc: ["'self'", "https://checkout.razorpay.com", "https://*.razorpay.com"],
            frameSrc: ["'self'", "https://*.razorpay.com"],
            connectSrc: ["'self'", "https://*.razorpay.com"],
            imgSrc: ["'self'", "data:", "https:"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            fontSrc: ["'self'", "https:", "data:"]
        }
    }
}));

// CORS
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

// Request body limits
app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({
    extended: true,
    limit: "20kb"
}));

// General API rate limit
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});

app.use("/api", apiLimiter);

// Admin login rate limit
const adminLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many admin login attempts. Please try again after 15 minutes."
    }
});

// Student login rate limit
const studentLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Please try again later."
    }
});

// Student registration / OTP rate limit
const otpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many verification requests. Please try again later."
    }
});

// Load routes
const routes = [
    ["admin", "./routes/adminRoutes"],
    ["students", "./routes/studentRoutes"],
    ["payments", "./routes/paymentRoutes"],
    ["enquiries", "./routes/enquiryRoutes"],
    ["sessions", "./routes/sessionRoutes"],
    ["bookings", "./routes/bookingRoutes"]
];

for (const [name, path] of routes) {
    try {
        const route = require(path);

        if (typeof route !== "function") {
            throw new Error(`${name} route does not export an Express router.`);
        }

        // Apply specific limits before the router
        if (name === "admin") {
            app.use("/api/admin/login", adminLoginLimiter);
        }

        if (name === "students") {
            app.use("/api/students/login", studentLoginLimiter);
            app.use("/api/students/register", otpLimiter);
            app.use("/api/students/verify-email", otpLimiter);
            app.use("/api/students/resend-email-otp", otpLimiter);
        }

        app.use(`/api/${name}`, route);

        console.log(`${name} routes loaded successfully`);

    } catch (error) {
        console.error(`ROUTE ERROR [${name}]:`, error);
        process.exit(1);
    }
}

// Health check
// Serve the React production build
const frontendPath = path.join(__dirname, "..", "dist");

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Geeta Gurukul Backend is running successfully!",
        status: "Healthy"
    });
});

app.use(express.static(frontendPath));

// React fallback for frontend routes
app.get("/{*splat}", (req, res, next) => {
    if (req.path.startsWith("/api")) {
        return next();
    }

    res.sendFile(path.join(frontendPath, "index.html"), (error) => {
        if (error) next(error);
    });
});



// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();
        await verifyEmailConnection();

        app.listen(PORT, () => {
            console.log(`Geeta Gurukul Backend running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();

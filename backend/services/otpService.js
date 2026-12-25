
const crypto = require("crypto");

// Generate a secure 6-digit OTP
const generateOTP = () => {
    return crypto.randomInt(100000, 1000000).toString();
};

// Hash OTP before storing it in MongoDB
const hashOTP = (otp) => {
    return crypto
        .createHash("sha256")
        .update(otp)
        .digest("hex");
};

// OTP validity: 5 minutes
const getOTPExpiry = () => {
    return new Date(Date.now() + 5 * 60 * 1000);
};

// Check whether OTP has expired
const isOTPExpired = (expiry) => {
    return !expiry || new Date() > new Date(expiry);
};

// Compare submitted OTP with stored hash
const verifyOTP = (otp, storedHash) => {
    if (!otp || !storedHash) {
        return false;
    }

    const submittedHash = hashOTP(otp);

    return crypto.timingSafeEqual(
        Buffer.from(submittedHash, "hex"),
        Buffer.from(storedHash, "hex")
    );
};

module.exports = {
    generateOTP,
    hashOTP,
    getOTPExpiry,
    isOTPExpired,
    verifyOTP
};

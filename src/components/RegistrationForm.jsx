

import { useState } from "react";

const API_URL = "http://localhost:5000/api";

export default function RegistrationForm({ setPage }) {
    const [mode, setMode] = useState("register");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [otp, setOtp] = useState("");
    const [pendingEmail, setPendingEmail] = useState("");

    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: ""
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // STUDENT REGISTRATION
    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (formData.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/students/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    fullName: formData.fullName,
                    email: formData.email,
                    phone: formData.phone,
                    password: formData.password
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Registration failed.");
            }

            const email = formData.email.trim().toLowerCase();

            setPendingEmail(email);
            setOtp("");
            setMode("verify");

            setFormData({
                fullName: "",
                email,
                phone: "",
                password: "",
                confirmPassword: ""
            });

            setSuccess(data.message);

        } catch (err) {
            setError(err.message || "Registration failed.");
        } finally {
            setLoading(false);
        }
    };

    // VERIFY EMAIL OTP
    const handleVerifyEmail = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!/^\d{6}$/.test(otp)) {
            setError("Please enter a valid 6-digit OTP.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/students/verify-email`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: pendingEmail,
                    otp
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "OTP verification failed.");
            }

            setMode("login");
            setOtp("");

            setFormData(prev => ({
                ...prev,
                email: pendingEmail,
                password: ""
            }));

            setSuccess("Email verified successfully! Please log in.");

        } catch (err) {
            setError(err.message || "OTP verification failed.");
        } finally {
            setLoading(false);
        }
    };

    // RESEND EMAIL OTP
    const handleResendOTP = async () => {
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/students/resend-email-otp`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: pendingEmail
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to resend OTP.");
            }

            setOtp("");
            setSuccess(data.message);

        } catch (err) {
            setError(err.message || "Unable to resend OTP.");
        } finally {
            setLoading(false);
        }
    };

    // STUDENT LOGIN
    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/students/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                if (data.emailVerificationRequired) {
                    setPendingEmail(formData.email.trim().toLowerCase());
                    setMode("verify");
                    setOtp("");
                }

                throw new Error(data.message || "Login failed.");
            }

            // Save student login details
            localStorage.setItem("studentToken", data.token);
            localStorage.setItem("student", JSON.stringify(data.student));

            // Clear form
            setFormData({
                fullName: "",
                email: "",
                phone: "",
                password: "",
                confirmPassword: ""
            });

            // Open the correct Student Portal dashboard
            setPage("dashboard");

        } catch (err) {
            setError(err.message || "Unable to log in.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section id="register" className="px-6 py-20 bg-black min-h-screen">
            <div className="max-w-xl mx-auto">

                <div className="text-center mb-10">
                    <p className="text-yellow-400 font-semibold tracking-widest uppercase text-sm">
                        Geeta Gurukul
                    </p>

                    <h2 className="text-3xl md:text-4xl font-bold text-white mt-3">
                        {mode === "register"
                            ? "Student Registration"
                            : mode === "verify"
                                ? "Verify Your Email"
                                : "Student Login"}
                    </h2>

                    <p className="text-zinc-400 mt-3">
                        {mode === "register"
                            ? "Create your account and begin your journey."
                            : mode === "verify"
                                ? `Enter the 6-digit OTP sent to ${pendingEmail}.`
                                : "Welcome back! Log in to your account."}
                    </p>
                </div>

                {/* EMAIL OTP VERIFICATION FORM */}
                {mode === "verify" ? (
                    <form
                        onSubmit={handleVerifyEmail}
                        className="bg-zinc-900/80 border border-zinc-700 rounded-3xl p-6 md:p-8 shadow-2xl space-y-5"
                    >
                        <div>
                            <label className="block text-sm text-zinc-300 mb-2">
                                Email Address
                            </label>

                            <input
                                type="email"
                                value={pendingEmail}
                                readOnly
                                className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-3 text-zinc-400 outline-none"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-zinc-300 mb-2">
                                6-Digit OTP
                            </label>

                            <input
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                value={otp}
                                onChange={(e) =>
                                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                                }
                                placeholder="Enter your OTP"
                                maxLength={6}
                                required
                                className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-3 text-white text-center text-2xl tracking-[0.5em] outline-none focus:border-yellow-400"
                            />
                        </div>

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl text-sm">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-3 rounded-xl text-sm">
                                {success}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading || otp.length !== 6}
                            className="w-full bg-gradient-to-r from-orange-500 to-yellow-400 text-black font-bold py-4 rounded-xl hover:scale-[1.02] transition disabled:opacity-50"
                        >
                            {loading ? "Verifying..." : "Verify Email"}
                        </button>

                        <button
                            type="button"
                            onClick={handleResendOTP}
                            disabled={loading}
                            className="w-full border border-yellow-400 text-yellow-400 font-semibold py-3 rounded-xl hover:bg-yellow-400/10 disabled:opacity-50"
                        >
                            Resend OTP
                        </button>

                        <p className="text-center text-sm text-zinc-400">
                            Already verified?

                            <button
                                type="button"
                                onClick={() => {
                                    setMode("login");
                                    setError("");
                                    setSuccess("");
                                    setOtp("");
                                    setFormData(prev => ({
                                        ...prev,
                                        email: pendingEmail,
                                        password: ""
                                    }));
                                }}
                                className="text-yellow-400 font-semibold ml-2"
                            >
                                Login here
                            </button>
                        </p>
                    </form>
                ) : (
                    /* REGISTRATION AND LOGIN FORM */
                    <form
                        onSubmit={mode === "register" ? handleRegister : handleLogin}
                        className="bg-zinc-900/80 border border-zinc-700 rounded-3xl p-6 md:p-8 shadow-2xl space-y-5"
                    >

                        {mode === "register" && (
                            <>
                                <div>
                                    <label className="block text-sm text-zinc-300 mb-2">
                                        Full Name
                                    </label>

                                    <input
                                        type="text"
                                        name="fullName"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                        placeholder="Enter your full name"
                                        required
                                        minLength={2}
                                        className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-yellow-400"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm text-zinc-300 mb-2">
                                        Mobile Number
                                    </label>

                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        placeholder="10-digit mobile number"
                                        pattern="[0-9]{10}"
                                        maxLength={10}
                                        required
                                        className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-yellow-400"
                                    />
                                </div>
                            </>
                        )}

                        <div>
                            <label className="block text-sm text-zinc-300 mb-2">
                                Email Address
                            </label>

                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter your email"
                                required
                                className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-yellow-400"
                            />
                        </div>

                        <div>
                            <label className="block text-sm text-zinc-300 mb-2">
                                Password
                            </label>

                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter your password"
                                minLength={8}
                                required
                                className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-yellow-400"
                            />
                        </div>

                        {mode === "register" && (
                            <div>
                                <label className="block text-sm text-zinc-300 mb-2">
                                    Confirm Password
                                </label>

                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    placeholder="Confirm your password"
                                    required
                                    className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-3 text-white outline-none focus:border-yellow-400"
                                />
                            </div>
                        )}

                        {error && (
                            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded-xl text-sm">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="bg-green-500/10 border border-green-500/30 text-green-400 p-3 rounded-xl text-sm">
                                {success}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-orange-500 to-yellow-400 text-black font-bold py-4 rounded-xl hover:scale-[1.02] transition disabled:opacity-50"
                        >
                            {loading
                                ? "Please wait..."
                                : mode === "register"
                                    ? "Create Account"
                                    : "Login"}
                        </button>

                        <p className="text-center text-sm text-zinc-400">
                            {mode === "register"
                                ? "Already have an account?"
                                : "Don't have an account?"}

                            <button
                                type="button"
                                onClick={() => {
                                    setMode(mode === "register" ? "login" : "register");
                                    setError("");
                                    setSuccess("");
                                }}
                                className="text-yellow-400 font-semibold ml-2"
                            >
                                {mode === "register" ? "Login here" : "Register here"}
                            </button>
                        </p>

                    </form>
                )}
            </div>
        </section>
    );
}

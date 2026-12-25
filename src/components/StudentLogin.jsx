
import { useState } from "react";

const API_URL = "http://localhost:5000/api";

export default function StudentLogin({ setPage }) {
    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_URL}/students/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Login failed.");
            }

            localStorage.setItem("studentToken", data.token);
            setPage("dashboard");

        } catch (err) {
            setError(err.message || "Unable to login.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="login-page">
            <div className="login-card">

                <div className="login-symbol">ॐ</div>

                <p className="login-label">GEETA GURUKUL STUDENT PORTAL</p>

                <h1>Welcome Back</h1>

                <p className="login-description">
                    Log in to continue your learning journey.
                </p>

                <form onSubmit={handleSubmit}>

                    <label>Email Address</label>
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Enter your registered email"
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Enter your password"
                        required
                    />

                    {error && <p className="login-error">{error}</p>}

                    <button type="submit" disabled={loading}>
                        {loading ? "Signing in..." : "Sign In →"}
                    </button>

                </form>

                <p className="login-register">
                    New to Geeta Gurukul?
                    <button onClick={() => setPage("register")}>
                        Register here
                    </button>
                </p>

                <button
                    className="login-home"
                    onClick={() => setPage("home")}
                >
                    ← Back to website
                </button>

            </div>
        </section>
    );
}

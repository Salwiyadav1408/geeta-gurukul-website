
import { useState } from "react";

const API_URL = "http://localhost:5000/api";

export default function AdminLogin({ setPage }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_URL}/admin/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok || !data.success || !data.token) {
                throw new Error(data.message || "Admin login failed.");
            }

            localStorage.setItem("adminToken", data.token);
            localStorage.setItem("adminDetails", JSON.stringify(data.admin));

            setPage("admin");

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
                <p className="login-label">GEETA GURUKUL ADMINISTRATION</p>
                <h1>Admin Login</h1>
                <p className="login-description">
                    Sign in to manage your Geeta Gurukul sessions.
                </p>

                <form onSubmit={handleSubmit}>
                    <label>Email Address</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Admin email"
                        required
                    />

                    <label>Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Admin password"
                        required
                    />

                    {error && <p className="login-error">{error}</p>}

                    <button type="submit" disabled={loading}>
                        {loading ? "Signing in..." : "Sign In →"}
                    </button>
                </form>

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


import { useEffect, useState } from "react";
import "./AdminDashboard.css";

const API_URL = "http://localhost:5000/api";

const emptyForm = {
    title: "",
    description: "",
    topic: "",
    scheduledAt: "",
    durationMinutes: 60,
    sessionFee: "",
    accessType: "paid",
    zoomMeetingUrl: ""
};

export default function AdminDashboard({ setPage, page }) {
    const [sessions, setSessions] = useState([]);
    const [students, setStudents] = useState([]);
    const [payments, setPayments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [studentsLoading, setStudentsLoading] = useState(true);
    const [paymentsLoading, setPaymentsLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [studentError, setStudentError] = useState("");
    const [paymentError, setPaymentError] = useState("");
    const [message, setMessage] = useState("");

    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const token = localStorage.getItem("adminToken");

    const authHeaders = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
    };

    const navigation = [
        { id: "admin", label: "Overview", icon: "🏠" },
        { id: "admin-students", label: "Students", icon: "👨‍🎓" },
        { id: "admin-sessions", label: "Manage Sessions", icon: "📚" },
        { id: "admin-create-session", label: "Create Session", icon: "➕" },
        { id: "admin-payments", label: "Payments & Bookings", icon: "💳" }
    ];

    useEffect(() => {
        fetchSessions();
        fetchStudents();
        fetchPayments();
    }, []);

    // FETCH ALL SESSIONS
    const fetchSessions = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/sessions/admin/all`,
                { headers: authHeaders }
            );

            const data = await response.json();

            if (response.status === 401 || response.status === 403) {
                handleLogout();
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Unable to load sessions.");
            }

            setSessions(data.sessions || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    // FETCH ALL STUDENTS
    const fetchStudents = async () => {
        try {
            setStudentsLoading(true);
            setStudentError("");

            const response = await fetch(
                `${API_URL}/students`,
                { headers: authHeaders }
            );

            const data = await response.json();

            if (response.status === 401 || response.status === 403) {
                handleLogout();
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Unable to load students.");
            }

            setStudents(data.students || []);
        } catch (err) {
            setStudentError(err.message);
        } finally {
            setStudentsLoading(false);
        }
    };

    // FETCH ALL PAYMENT RECORDS
    const fetchPayments = async () => {
        try {
            setPaymentsLoading(true);
            setPaymentError("");

            const response = await fetch(
                `${API_URL}/payments/admin/all`,
                { headers: authHeaders }
            );

            const data = await response.json();

            if (response.status === 401 || response.status === 403) {
                handleLogout();
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Unable to load payments.");
            }

            setPayments(data.payments || []);
        } catch (err) {
            setPaymentError(err.message);
        } finally {
            setPaymentsLoading(false);
        }
    };

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    const resetForm = () => {
        setForm(emptyForm);
        setEditingId(null);
        setError("");
        setMessage("");
    };

    // CREATE OR UPDATE SESSION
    const handleSubmit = async (event) => {
        event.preventDefault();

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const payload = {
                ...form,
                durationMinutes: Number(form.durationMinutes),
                sessionFee: Number(form.sessionFee),
                scheduledAt: new Date(form.scheduledAt).toISOString()
            };

            const url = editingId
                ? `${API_URL}/sessions/${editingId}`
                : `${API_URL}/sessions`;

            const method = editingId ? "PUT" : "POST";

            const response = await fetch(url, {
                method,
                headers: authHeaders,
                body: JSON.stringify(payload)
            });

            const data = await response.json();

            if (response.status === 401 || response.status === 403) {
                handleLogout();
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Unable to save session.");
            }

            setMessage(
                editingId
                    ? "Session updated successfully!"
                    : "Session created successfully!"
            );

            resetForm();
            await fetchSessions();
            setPage("admin-sessions");
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    // EDIT SESSION
    const handleEdit = (session) => {
        setEditingId(session._id);

        setForm({
            title: session.title || "",
            description: session.description || "",
            topic: session.topic || "",
            scheduledAt: session.scheduledAt
                ? new Date(session.scheduledAt).toISOString().slice(0, 16)
                : "",
            durationMinutes: session.durationMinutes || 60,
            sessionFee: session.sessionFee ?? "",
            accessType: session.accessType || "paid",
            zoomMeetingUrl: session.zoomMeetingUrl || ""
        });

        setError("");
        setMessage("");
        setPage("admin-create-session");
    };

    // DELETE SESSION
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this session?"
        );

        if (!confirmed) return;

        try {
            setError("");

            const response = await fetch(
                `${API_URL}/sessions/${id}`,
                {
                    method: "DELETE",
                    headers: authHeaders
                }
            );

            const data = await response.json();

            if (response.status === 401 || response.status === 403) {
                handleLogout();
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete session.");
            }

            setMessage("Session deleted successfully!");
            await fetchSessions();
        } catch (err) {
            setError(err.message);
        }
    };

    // ADMIN LOGOUT
    const handleLogout = () => {
        localStorage.removeItem("adminToken");
        setPage("admin-login");
    };

    // FORMAT DATE
    const formatDate = (date) => {
        if (!date) return "Not scheduled";

        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    const pageTitle = navigation.find(
        (item) => item.id === page
    )?.label || "Admin Overview";

    return (
        <div className="admin-layout">

            {/* SIDEBAR */}
            <aside className="admin-sidebar">

                <div className="admin-brand">
                    <h2>Geeta Gurukul</h2>
                    <p>Admin Panel</p>
                </div>

                <nav className="admin-navigation">
                    {navigation.map((item) => (
                        <button
                            key={item.id}
                            className={
                                page === item.id
                                    ? "admin-nav-link active"
                                    : "admin-nav-link"
                            }
                            onClick={() => {
                                setError("");
                                setStudentError("");
                                setPaymentError("");
                                setMessage("");
                                setPage(item.id);
                            }}
                        >
                            <span>{item.icon}</span>
                            {item.label}
                        </button>
                    ))}
                </nav>

                <button
                    className="admin-logout"
                    onClick={handleLogout}
                >
                    ↪ Logout
                </button>

            </aside>

            {/* MAIN CONTENT */}
            <main className="admin-main">

                <header className="admin-topbar">
                    <div>
                        <p>GEETA GURUKUL / ADMIN</p>
                        <h1>{pageTitle}</h1>
                    </div>
                </header>

                {/* OVERVIEW */}
                {page === "admin" && (
                    <section className="admin-content">

                        <h2>Welcome to the Admin Dashboard</h2>
                        <p>Manage students, live Zoom sessions and bookings from here.</p>

                        <div className="admin-overview-cards">

                            <div className="admin-overview-card">
                                <span>👨‍🎓</span>
                                <h3>{studentsLoading ? "..." : students.length}</h3>
                                <p>Total Registered Students</p>
                            </div>

                            <div className="admin-overview-card">
                                <span>📚</span>
                                <h3>{loading ? "..." : sessions.length}</h3>
                                <p>Total Sessions</p>
                            </div>

                            <div className="admin-overview-card">
                                <span>✉️</span>
                                <h3>
                                    {studentsLoading
                                        ? "..."
                                        : students.filter((s) => s.emailVerified).length}
                                </h3>
                                <p>Email Verified Students</p>
                            </div>

                        </div>

                        <div className="admin-quick-actions">
                            <h3>Quick Actions</h3>

                            <button onClick={() => setPage("admin-students")}>
                                View Students
                            </button>

                            <button onClick={() => {
                                resetForm();
                                setPage("admin-create-session");
                            }}>
                                Create Zoom Session
                            </button>

                            <button onClick={() => setPage("admin-sessions")}>
                                Manage Sessions
                            </button>
                        </div>

                    </section>
                )}

                {/* STUDENTS PAGE */}
                {page === "admin-students" && (
                    <section className="admin-content">

                        <div className="admin-section-heading">
                            <h2>Registered Students</h2>

                            <button onClick={fetchStudents}>
                                Refresh Students
                            </button>
                        </div>

                        <div className="student-summary">
                            <div>
                                <strong>{students.length}</strong>
                                <span>Total Accounts</span>
                            </div>

                            <div>
                                <strong>
                                    {students.filter((s) => s.emailVerified).length}
                                </strong>
                                <span>Email Verified</span>
                            </div>

                            <div>
                                <strong>
                                    {students.filter((s) => !s.emailVerified).length}
                                </strong>
                                <span>Pending Verification</span>
                            </div>
                        </div>

                        {studentsLoading && <p>Loading students...</p>}

                        {studentError && (
                            <p className="login-error">{studentError}</p>
                        )}

                        {!studentsLoading && !studentError && students.length === 0 && (
                            <p>No registered students found.</p>
                        )}

                        <div className="admin-student-list">
                            {students.map((student) => (
                                <article
                                    className="admin-student-card"
                                    key={student._id}
                                >
                                    <div>
                                        <h3>{student.fullName}</h3>
                                        <p>{student.email}</p>
                                        <p>{student.phone}</p>
                                        <p>
                                            Registered: {formatDate(student.createdAt)}
                                        </p>
                                    </div>

                                    <div className="admin-student-status">
                                        <span>
                                            Email: {student.emailVerified ? "Verified" : "Pending"}
                                        </span>

                                        <span>
                                            Account: {student.accountStatus || "Active"}
                                        </span>

                                        <span>
                                            Enrollment: {student.enrollmentStatus || "Not enrolled"}
                                        </span>

                                        <span>
                                            Payment record: {student.paymentStatus || "See session bookings"}
                                        </span>
                                    </div>
                                </article>
                            ))}
                        </div>

                        <p className="admin-hint">
                            Note: Session payments are recorded separately from student
                            accounts. The payment status shown here is not a complete
                            record of individual Zoom session payments.
                        </p>

                    </section>
                )}

                {/* MANAGE SESSIONS PAGE */}
                {page === "admin-sessions" && (
                    <section className="admin-content">

                        <div className="admin-section-heading">
                            <h2>All Zoom Sessions</h2>

                            <div>
                                <button onClick={fetchSessions}>
                                    Refresh
                                </button>

                                <button onClick={() => {
                                    resetForm();
                                    setPage("admin-create-session");
                                }}>
                                    + Create Session
                                </button>
                            </div>
                        </div>

                        {loading && <p>Loading sessions...</p>}

                        {error && <p className="login-error">{error}</p>}

                        {message && <p className="admin-success">{message}</p>}

                        {!loading && sessions.length === 0 && (
                            <p>No sessions have been created yet.</p>
                        )}

                        <div className="admin-session-list">
                            {sessions.map((session) => (
                                <article
                                    className="admin-session-card"
                                    key={session._id}
                                >
                                    <div>
                                        <h3>{session.title}</h3>
                                        <p>{session.description}</p>
                                        <p><strong>Topic:</strong> {session.topic}</p>
                                        <p><strong>Date:</strong> {formatDate(session.scheduledAt)}</p>
                                        <p><strong>Duration:</strong> {session.durationMinutes} minutes</p>
                                        <p><strong>Fee:</strong> ₹{session.sessionFee}</p>
                                        <p><strong>Access:</strong> {session.accessType}</p>
                                        <p>
                                            <strong>Zoom link:</strong>{" "}
                                            {session.zoomMeetingUrl ? "Added" : "Not added"}
                                        </p>
                                    </div>

                                    <div className="admin-card-actions">
                                        <button onClick={() => handleEdit(session)}>
                                            Edit
                                        </button>

                                        <button
                                            className="admin-delete-button"
                                            onClick={() => handleDelete(session._id)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>

                    </section>
                )}

                {/* CREATE SESSION PAGE */}
                {page === "admin-create-session" && (
                    <section className="admin-content">

                        <div className="admin-section-heading">
                            <h2>{editingId ? "Edit Session" : "Create a Zoom Session"}</h2>
                        </div>

                        {error && <p className="login-error">{error}</p>}
                        {message && <p className="admin-success">{message}</p>}

                        <form
                            className="admin-form-card"
                            onSubmit={handleSubmit}
                        >
                            <label>Session Title</label>
                            <input
                                type="text"
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                required
                            />

                            <label>Topic</label>
                            <input
                                type="text"
                                name="topic"
                                value={form.topic}
                                onChange={handleChange}
                                required
                            />

                            <label>Description</label>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows="4"
                                required
                            />

                            <label>Date and Time</label>
                            <input
                                type="datetime-local"
                                name="scheduledAt"
                                value={form.scheduledAt}
                                onChange={handleChange}
                                required
                            />

                            <label>Duration (minutes)</label>
                            <input
                                type="number"
                                name="durationMinutes"
                                min="1"
                                value={form.durationMinutes}
                                onChange={handleChange}
                                required
                            />

                            <label>Session Fee (₹)</label>
                            <input
                                type="number"
                                name="sessionFee"
                                min="0"
                                value={form.sessionFee}
                                onChange={handleChange}
                                required
                            />

                            <label>Access Type</label>
                            <select
                                name="accessType"
                                value={form.accessType}
                                onChange={handleChange}
                                required
                            >
                                <option value="paid">Paid</option>
                                <option value="free">Free</option>
                            </select>

                            <label>Zoom Meeting Link</label>
                            <input
                                type="url"
                                name="zoomMeetingUrl"
                                value={form.zoomMeetingUrl}
                                onChange={handleChange}
                                placeholder="https://zoom.us/j/..."
                            />

                            <div className="admin-form-actions">
                                <button type="submit" disabled={saving}>
                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Session"
                                            : "Create Session"}
                                </button>

                                <button
                                    type="button"
                                    className="admin-cancel-button"
                                    onClick={() => {
                                        resetForm();
                                        setPage("admin-sessions");
                                    }}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>

                    </section>
                )}

                {/* PAYMENTS AND BOOKINGS PAGE */}
                {page === "admin-payments" && (
                    <section className="admin-content">

                        <div className="admin-section-heading">
                            <h2>Payments & Bookings</h2>

                            <button onClick={fetchPayments}>
                                Refresh Payments
                            </button>
                        </div>

                        <div className="student-summary">
                            <div>
                                <strong>{payments.length}</strong>
                                <span>Total Payment Records</span>
                            </div>

                            <div>
                                <strong>
                                    {payments.filter((p) => p.status === "paid").length}
                                </strong>
                                <span>Successful Payments</span>
                            </div>

                            <div>
                                <strong>
                                    {payments.filter((p) => p.status === "created").length}
                                </strong>
                                <span>Pending Checkout</span>
                            </div>
                        </div>

                        {paymentsLoading && (
                            <p>Loading payment records...</p>
                        )}

                        {paymentError && (
                            <p className="login-error">{paymentError}</p>
                        )}

                        {!paymentsLoading && !paymentError && payments.length === 0 && (
                            <p>No payment records found.</p>
                        )}

                        <div className="admin-session-list">
                            {payments.map((payment) => (
                                <article
                                    className="admin-session-card"
                                    key={payment._id}
                                >
                                    <div>
                                        <h3>
                                            {payment.student?.fullName || "Student unavailable"}
                                        </h3>

                                        <p>
                                            <strong>Email:</strong>{" "}
                                            {payment.student?.email || "N/A"}
                                        </p>

                                        <p>
                                            <strong>Phone:</strong>{" "}
                                            {payment.student?.phone || "N/A"}
                                        </p>

                                        <p>
                                            <strong>Session:</strong>{" "}
                                            {payment.session?.title || "Not linked"}
                                        </p>

                                        <p>
                                            <strong>Topic:</strong>{" "}
                                            {payment.session?.topic || "N/A"}
                                        </p>

                                        <p>
                                            <strong>Amount:</strong>{" "}
                                            {payment.currency} {payment.amount}
                                        </p>

                                        <p>
                                            <strong>Payment Purpose:</strong>{" "}
                                            {(payment.purpose || "N/A").replaceAll("_", " ")}
                                        </p>

                                        <p>
                                            <strong>Payment Date:</strong>{" "}
                                            {formatDate(payment.createdAt)}
                                        </p>

                                        <p>
                                            <strong>Paid At:</strong>{" "}
                                            {payment.paidAt
                                                ? formatDate(payment.paidAt)
                                                : "Not paid"}
                                        </p>

                                        <p>
                                            <strong>Razorpay Payment ID:</strong>{" "}
                                            {payment.razorpayPaymentId || "Not available"}
                                        </p>
                                    </div>

                                    <div className="admin-student-status">
                                        <span>
                                            Status: {(payment.status || "unknown").toUpperCase()}
                                        </span>

                                        <span>
                                            Booking: {payment.status === "paid"
                                                ? "Payment verified"
                                                : "Not confirmed"}
                                        </span>
                                    </div>
                                </article>
                            ))}
                        </div>

                    </section>
                )}

            </main>
        </div>
    );
}



import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

export default function StudentDashboard({ setPage }) {
    const [student, setStudent] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [actionLoading, setActionLoading] = useState("");
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const token = localStorage.getItem("studentToken");

    const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
    };

    const loadDashboard = async (showLoader = false) => {
        if (!token) {
            setPage("login");
            return;
        }

        if (showLoader) setRefreshing(true);
        else setLoading(true);

        setError("");
        setNotice("");

        try {
            // Profile is essential; sessions and bookings are independent.
            const profileResponse = await fetch(
                `${API_URL}/students/me`,
                { headers }
            );

            const profileData = await profileResponse.json();

            if (profileResponse.status === 401) {
                localStorage.removeItem("studentToken");
                setPage("login");
                return;
            }

            if (!profileResponse.ok || !profileData.success) {
                throw new Error(
                    profileData.message || "Unable to load your profile."
                );
            }

            setStudent(profileData.student);

            // Load sessions and bookings independently.
            const [sessionsResult, bookingsResult] = await Promise.allSettled([
                fetch(`${API_URL}/sessions`, { headers })
                    .then(async response => {
                        const data = await response.json();
                        if (!response.ok) {
                            throw new Error(data.message || "Sessions unavailable.");
                        }
                        return data.sessions || [];
                    }),

                fetch(`${API_URL}/bookings/my`, { headers })
                    .then(async response => {
                        const data = await response.json();
                        if (!response.ok) {
                            throw new Error(data.message || "Bookings unavailable.");
                        }
                        return data.bookings || [];
                    })
            ]);

            if (sessionsResult.status === "fulfilled") {
                setSessions(sessionsResult.value);
            } else {
                setSessions([]);
                setNotice("Session information is temporarily unavailable.");
            }

            if (bookingsResult.status === "fulfilled") {
                setBookings(bookingsResult.value);
            } else {
                setBookings([]);
                setNotice(previous =>
                    previous
                        ? previous + " Booking information is temporarily unavailable."
                        : "Booking information is temporarily unavailable."
                );
            }

        } catch (err) {
            setError(err.message || "Unable to load dashboard.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

    const bookSession = async (sessionId) => {
        setActionLoading(sessionId);
        setError("");
        setNotice("");

        try {
            const response = await fetch(
                `${API_URL}/bookings/${sessionId}`,
                {
                    method: "POST",
                    headers
                }
            );

            const data = await response.json();

            if (response.status === 402) {
                throw new Error(
                    "Zoom access payment is required before booking."
                );
            }

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to book this session.");
            }

            setNotice("Your session booking was successful.");
            await loadDashboard(true);

        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading("");
        }
    };

    const joinSession = async (sessionId) => {
        setActionLoading(sessionId);
        setError("");

        try {
            const response = await fetch(
                `${API_URL}/bookings/session/${sessionId}/join`,
                { headers }
            );

            const data = await response.json();

            if (!response.ok || !data.success || !data.zoomMeetingUrl) {
                throw new Error(
                    data.message || "Session link is not available."
                );
            }

            window.open(
                data.zoomMeetingUrl,
                "_blank",
                "noopener,noreferrer"
            );

        } catch (err) {
            setError(err.message);
        } finally {
            setActionLoading("");
        }
    };

    const logout = () => {
        localStorage.removeItem("studentToken");
        setPage("login");
    };

    const scrollToSection = (id) => {
        document.getElementById(id)?.scrollIntoView({
            behavior: "smooth"
        });
    };

    if (loading) {
        return (
            <div className="gg-dashboard-loading">
                <div className="gg-loading-symbol">ॐ</div>
                <h2>Preparing your learning space...</h2>
                <p>Please wait a moment.</p>
                <style>{dashboardStyles}</style>
            </div>
        );
    }

    if (!student) {
        return (
            <div className="gg-dashboard-loading">
                <h2>Unable to open your dashboard</h2>
                <p>{error || "Please log in to continue."}</p>
                <button className="gg-primary-button" onClick={() => setPage("login")}>
                    Go to Login
                </button>
                <style>{dashboardStyles}</style>
            </div>
        );
    }

    return (
        <div className="gg-dashboard">

            <style>{dashboardStyles}</style>

            {/* SIDEBAR */}
            <aside className="gg-sidebar">

                <div className="gg-brand">
                    <span className="gg-brand-symbol">ॐ</span>
                    <div>
                        <strong>Geeta Gurukul</strong>
                        <small>STUDENT PORTAL</small>
                    </div>
                </div>

                <p className="gg-menu-label">MENU</p>

                <nav className="gg-navigation">
                    <button
                        className="gg-nav-active"
                        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    >
                        <span>◈</span> Overview
                    </button>

                    <button onClick={() => scrollToSection("my-sessions")}>
                        <span>▦</span> My Sessions
                    </button>

                    <button onClick={() => scrollToSection("my-bookings")}>
                        <span>◷</span> My Bookings
                    </button>

                    <button onClick={() => setPage("home")}>
                        <span>↗</span> Visit Website
                    </button>
                </nav>

                <div className="gg-sidebar-bottom">
                    <div className="gg-sidebar-note">
                        <span>ॐ</span>
                        <p>Knowledge is the beginning of transformation.</p>
                    </div>

                    <button className="gg-logout" onClick={logout}>
                        Log Out <span>↗</span>
                    </button>
                </div>

            </aside>

            {/* MAIN DASHBOARD */}
            <main className="gg-dashboard-main">

                <header className="gg-dashboard-header">
                    <div>
                        <p className="gg-eyebrow">GEETA GURUKUL / STUDENT PORTAL</p>
                        <h1>Welcome back, {student.fullName}!</h1>
                        <p className="gg-subtitle">
                            Your journey of learning, reflection and growth continues.
                        </p>
                    </div>

                    <div className="gg-profile-avatar">
                        {student.fullName?.charAt(0)?.toUpperCase()}
                    </div>
                </header>

                {error && (
                    <div className="gg-alert gg-alert-error">
                        {error}
                    </div>
                )}

                {notice && (
                    <div className="gg-alert gg-alert-notice">
                        {notice}
                    </div>
                )}

                {/* SUMMARY */}
                <section className="gg-stats">

                    <article className="gg-stat-card">
                        <span>ACCOUNT STATUS</span>
                        <strong className="gg-status">
                            {student.accountStatus || "Active"}
                        </strong>
                        <small>Your student account</small>
                    </article>

                    <article className="gg-stat-card">
                        <span>UPCOMING SESSIONS</span>
                        <strong>{sessions.length}</strong>
                        <small>Scheduled learning sessions</small>
                    </article>

                    <article className="gg-stat-card">
                        <span>MY BOOKINGS</span>
                        <strong>{bookings.length}</strong>
                        <small>Your session reservations</small>
                    </article>

                </section>

                {/* WELCOME BANNER */}
                <section className="gg-welcome-banner">
                    <div>
                        <p className="gg-eyebrow">YOUR GEETA GURUKUL JOURNEY</p>
                        <h2>Learn. Reflect. Grow.</h2>
                        <p>
                            Discover practical wisdom, develop a new perspective
                            and apply timeless teachings in everyday life.
                        </p>

                        <button onClick={() => scrollToSection("my-sessions")}>
                            Explore Sessions <span>→</span>
                        </button>
                    </div>

                    <div className="gg-banner-om">ॐ</div>
                </section>

                {/* STUDENT PROFILE */}
                <section className="gg-content-section">
                    <div className="gg-section-heading">
                        <div>
                            <p className="gg-eyebrow">YOUR ACCOUNT</p>
                            <h2>Student Profile</h2>
                        </div>
                    </div>

                    <div className="gg-profile-card">
                        <div className="gg-profile-row">
                            <span>Full Name</span>
                            <strong>{student.fullName}</strong>
                        </div>

                        <div className="gg-profile-row">
                            <span>Email Address</span>
                            <strong>{student.email}</strong>
                        </div>

                        <div className="gg-profile-row">
                            <span>Phone Number</span>
                            <strong>{student.phone}</strong>
                        </div>

                        <div className="gg-profile-row">
                            <span>Account Status</span>
                            <strong className="gg-status">
                                {student.accountStatus || "Active"}
                            </strong>
                        </div>
                    </div>
                </section>

                {/* SESSIONS */}
                <section className="gg-content-section" id="my-sessions">

                    <div className="gg-section-heading">
                        <div>
                            <p className="gg-eyebrow">YOUR LEARNING SCHEDULE</p>
                            <h2>Upcoming Sessions</h2>
                            <p>Explore the upcoming Zoom learning sessions.</p>
                        </div>

                        <button
                            className="gg-refresh-button"
                            onClick={() => loadDashboard(true)}
                            disabled={refreshing}
                        >
                            {refreshing ? "Refreshing..." : "↻ Refresh"}
                        </button>
                    </div>

                    {sessions.length === 0 ? (
                        <div className="gg-empty-card">
                            <span>◷</span>
                            <h3>No upcoming sessions yet</h3>
                            <p>
                                New Zoom sessions will appear here once they
                                are scheduled by Geeta Gurukul.
                            </p>
                        </div>
                    ) : (
                        <div className="gg-session-list">
                            {sessions.map(session => {
                                const booked = bookings.some(booking =>
                                    booking.session?._id === session._id ||
                                    booking.session === session._id
                                );

                                return (
                                    <article
                                        className="gg-session-card"
                                        key={session._id}
                                    >
                                        <div className="gg-session-date">
                                            <span>
                                                {new Date(session.scheduledAt)
                                                    .toLocaleDateString("en-IN", {
                                                        day: "2-digit"
                                                    })}
                                            </span>
                                            <small>
                                                {new Date(session.scheduledAt)
                                                    .toLocaleDateString("en-IN", {
                                                        month: "short"
                                                    })}
                                            </small>
                                        </div>

                                        <div className="gg-session-details">
                                            <h3>{session.title}</h3>
                                            <p>
                                                {session.description ||
                                                    session.topic ||
                                                    "Geeta Gurukul learning session"}
                                            </p>

                                            <small>
                                                {new Date(session.scheduledAt)
                                                    .toLocaleString("en-IN", {
                                                        dateStyle: "medium",
                                                        timeStyle: "short"
                                                    })}
                                                {" · "}
                                                {session.durationMinutes || 60} minutes
                                            </small>
                                        </div>

                                        {booked ? (
                                            <button
                                                className="gg-join-button"
                                                onClick={() => joinSession(session._id)}
                                                disabled={actionLoading === session._id}
                                            >
                                                {actionLoading === session._id
                                                    ? "Please wait..."
                                                    : "Join Session →"}
                                            </button>
                                        ) : (
                                            <button
                                                className="gg-primary-button"
                                                onClick={() => bookSession(session._id)}
                                                disabled={actionLoading === session._id}
                                            >
                                                {actionLoading === session._id
                                                    ? "Please wait..."
                                                    : "Book Session"}
                                            </button>
                                        )}
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* BOOKINGS */}
                <section className="gg-content-section" id="my-bookings">

                    <div className="gg-section-heading">
                        <div>
                            <p className="gg-eyebrow">YOUR ACTIVITY</p>
                            <h2>My Bookings</h2>
                            <p>Keep track of your reserved sessions.</p>
                        </div>
                    </div>

                    {bookings.length === 0 ? (
                        <div className="gg-empty-card">
                            <span>▤</span>
                            <h3>No bookings yet</h3>
                            <p>
                                Your booked Zoom sessions will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="gg-booking-list">
                            {bookings.map(booking => (
                                <article key={booking._id}>
                                    <div>
                                        <h3>
                                            {booking.session?.title ||
                                                "Geeta Gurukul Session"}
                                        </h3>
                                        <p>
                                            Booked on:{" "}
                                            {booking.bookedAt
                                                ? new Date(booking.bookedAt)
                                                    .toLocaleDateString("en-IN")
                                                : "Date unavailable"}
                                        </p>
                                    </div>

                                    <div className="gg-booking-status">
                                        <span>
                                            {booking.bookingStatus || "Pending"}
                                        </span>
                                        <small>
                                            Payment: {booking.paymentStatus || "Pending"}
                                        </small>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                <footer className="gg-dashboard-footer">
                    © 2026 Geeta Gurukul · Learn with wisdom.
                </footer>

            </main>
        </div>
    );
}

const dashboardStyles = `
.gg-dashboard, .gg-dashboard * {
    box-sizing: border-box;
}

.gg-dashboard {
    min-height: 100vh;
    display: grid;
    grid-template-columns: 255px minmax(0, 1fr);
    background: #f7f1e5;
    color: #263c35;
    font-family: Arial, sans-serif;
}

.gg-sidebar {
    background: #123c36;
    color: #fff;
    padding: 32px 22px;
    display: flex;
    flex-direction: column;
    min-height: 100vh;
}

.gg-brand {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-bottom: 30px;
    border-bottom: 1px solid rgba(255,255,255,.15);
}

.gg-brand-symbol {
    color: #d6b45c;
    font-family: Georgia, serif;
    font-size: 38px;
}

.gg-brand strong {
    display: block;
    font-family: Georgia, serif;
    font-size: 19px;
}

.gg-brand small {
    display: block;
    color: #d6b45c;
    font-size: 9px;
    letter-spacing: 2px;
    margin-top: 5px;
}

.gg-menu-label, .gg-eyebrow {
    font-size: 10px;
    letter-spacing: 2px;
    font-weight: 800;
    color: #a47e2d;
}

.gg-menu-label {
    color: #c6bfae;
    margin: 35px 0 12px;
}

.gg-navigation {
    display: grid;
    gap: 9px;
}

.gg-navigation button, .gg-logout {
    border: 0;
    border-radius: 7px;
    padding: 14px;
    text-align: left;
    background: transparent;
    color: #e9e5d9;
    cursor: pointer;
    font-size: 14px;
}

.gg-navigation button span {
    display: inline-block;
    width: 28px;
    color: #d6b45c;
}

.gg-navigation button:hover, .gg-navigation .gg-nav-active {
    background: rgba(214,180,92,.16);
    color: #e4c574;
}

.gg-sidebar-bottom {
    margin-top: auto;
}

.gg-sidebar-note {
    border-top: 1px solid rgba(255,255,255,.15);
    border-bottom: 1px solid rgba(255,255,255,.15);
    padding: 22px 5px;
    text-align: center;
}

.gg-sidebar-note span {
    font-size: 34px;
    color: #d6b45c;
}

.gg-sidebar-note p {
    font-family: Georgia, serif;
    font-size: 13px;
    line-height: 1.6;
    color: #e4e0d5;
}

.gg-logout {
    width: 100%;
    margin-top: 15px;
    display: flex;
    justify-content: space-between;
}

.gg-logout:hover {
    color: #e4c574;
}

.gg-dashboard-main {
    min-width: 0;
    padding: 42px clamp(20px, 5%, 75px);
}

.gg-dashboard-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    margin-bottom: 32px;
}

.gg-dashboard-header .gg-eyebrow {
    margin: 0;
}

.gg-dashboard-header h1 {
    font-family: Georgia, serif;
    font-size: clamp(26px, 3vw, 38px);
    color: #123c36;
    margin: 12px 0;
}

.gg-subtitle {
    color: #77776f;
    font-size: 14px;
}

.gg-profile-avatar {
    width: 58px;
    height: 58px;
    flex-shrink: 0;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: #123c36;
    color: #e4c574;
    font-family: Georgia, serif;
    font-size: 27px;
}

.gg-alert {
    padding: 15px 18px;
    border-radius: 8px;
    margin-bottom: 20px;
    font-size: 13px;
}

.gg-alert-error {
    background: #fff0ed;
    color: #a43d32;
    border: 1px solid #e9c2ba;
}

.gg-alert-notice {
    background: #fff8e8;
    color: #84651f;
    border: 1px solid #e8d7a9;
}

.gg-stats {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 17px;
    margin-bottom: 25px;
}

.gg-stat-card, .gg-profile-card {
    background: #fffdf8;
    border: 1px solid #e8dfcf;
    border-radius: 11px;
    padding: 23px;
}

.gg-stat-card > span {
    color: #898477;
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 1px;
}

.gg-stat-card > strong {
    display: block;
    color: #123c36;
    font-family: Georgia, serif;
    font-size: 29px;
    margin: 13px 0 7px;
}

.gg-stat-card > small {
    color: #888477;
    font-size: 12px;
}

.gg-stat-card .gg-status {
    color: #26734d;
    font-size: 23px;
    text-transform: capitalize;
}

.gg-welcome-banner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    background: #123c36;
    border-radius: 13px;
    padding: 35px;
    margin-bottom: 40px;
    color: white;
}

.gg-welcome-banner .gg-eyebrow {
    color: #d6b45c;
}

.gg-welcome-banner h2 {
    font-family: Georgia, serif;
    color: #e4c574;
    font-size: 32px;
    margin: 12px 0;
}

.gg-welcome-banner p:not(.gg-eyebrow) {
    max-width: 560px;
    color: #e5e1d7;
    font-size: 14px;
    line-height: 1.8;
}

.gg-welcome-banner button {
    margin-top: 10px;
    padding: 12px 17px;
    border: 1px solid #d6b45c;
    background: transparent;
    color: #e4c574;
    border-radius: 6px;
    cursor: pointer;
}

.gg-banner-om {
    font-family: Georgia, serif;
    color: rgba(214,180,92,.4);
    font-size: 105px;
}

.gg-content-section {
    margin-bottom: 42px;
    scroll-margin-top: 25px;
}

.gg-section-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 15px;
    margin-bottom: 20px;
}

.gg-section-heading .gg-eyebrow {
    margin: 0 0 8px;
}

.gg-section-heading h2 {
    font-family: Georgia, serif;
    font-size: 26px;
    color: #123c36;
    margin: 0 0 7px;
}

.gg-section-heading p:not(.gg-eyebrow) {
    color: #858176;
    font-size: 13px;
}

.gg-profile-card {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0 30px;
}

.gg-profile-row {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 17px 0;
    border-bottom: 1px solid #eee6d8;
    min-width: 0;
}

.gg-profile-row span {
    color: #898477;
    font-size: 12px;
}

.gg-profile-row strong {
    color: #123c36;
    font-size: 14px;
    overflow-wrap: anywhere;
}

.gg-profile-row .gg-status {
    color: #26734d;
    text-transform: capitalize;
}

.gg-refresh-button {
    padding: 10px 15px;
    background: transparent;
    border: 1px solid #c6a04a;
    color: #84651f;
    border-radius: 6px;
    cursor: pointer;
}

.gg-refresh-button:disabled {
    opacity: .5;
}

.gg-empty-card {
    background: #fffdf8;
    border: 1px dashed #d8c9a9;
    border-radius: 11px;
    text-align: center;
    padding: 35px 20px;
}

.gg-empty-card > span {
    font-size: 30px;
    color: #b28d3e;
}

.gg-empty-card h3 {
    color: #123c36;
    font-family: Georgia, serif;
    margin: 12px 0;
}

.gg-empty-card p {
    color: #858176;
    font-size: 13px;
    line-height: 1.7;
}

.gg-session-list, .gg-booking-list {
    display: grid;
    gap: 13px;
}

.gg-session-card, .gg-booking-list article {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 18px;
    background: #fffdf8;
    border: 1px solid #e8dfcf;
    border-radius: 10px;
    padding: 20px;
}

.gg-session-date {
    min-width: 62px;
    height: 65px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: #f0e7d2;
    color: #84651f;
}

.gg-session-date span {
    font-size: 23px;
    font-weight: 800;
}

.gg-session-date small {
    font-size: 11px;
}

.gg-session-details {
    flex: 1;
    min-width: 0;
}

.gg-session-details h3, .gg-booking-list h3 {
    color: #123c36;
    font-family: Georgia, serif;
    margin: 0 0 8px;
}

.gg-session-details p, .gg-session-details small,
.gg-booking-list p {
    color: #858176;
    font-size: 12px;
    line-height: 1.7;
}

.gg-primary-button, .gg-join-button {
    padding: 12px 17px;
    border: 0;
    border-radius: 6px;
    background: #123c36;
    color: white;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
}

.gg-join-button {
    background: #a47e2d;
}

.gg-primary-button:disabled, .gg-join-button:disabled {
    opacity: .55;
    cursor: not-allowed;
}

.gg-booking-status {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 7px;
    font-size: 12px;
    color: #26734d;
    text-transform: capitalize;
}

.gg-booking-status small {
    color: #858176;
}

.gg-dashboard-footer {
    border-top: 1px solid #e5dccb;
    padding: 25px 0 10px;
    text-align: center;
    color: #858176;
    font-size: 12px;
}

.gg-dashboard-loading {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: #f7f1e5;
    color: #123c36;
    text-align: center;
    padding: 25px;
}

.gg-loading-symbol {
    font-family: Georgia, serif;
    color: #b28d3e;
    font-size: 55px;
}

.gg-dashboard-loading h2 {
    font-family: Georgia, serif;
}

.gg-dashboard-loading p {
    color: #858176;
}

@media (max-width: 900px) {
    .gg-dashboard {
        grid-template-columns: 1fr;
    }

    .gg-sidebar {
        min-height: auto;
        padding: 20px;
    }

    .gg-navigation {
        display: flex;
        flex-wrap: wrap;
    }

    .gg-sidebar-note {
        display: none;
    }

    .gg-sidebar-bottom {
        margin-top: 15px;
    }

    .gg-dashboard-main {
        padding: 30px 22px;
    }
}

@media (max-width: 600px) {
    .gg-stats {
        grid-template-columns: 1fr;
    }

    .gg-profile-card {
        grid-template-columns: 1fr;
    }

    .gg-session-card {
        flex-wrap: wrap;
    }

    .gg-session-details {
        min-width: calc(100% - 85px);
    }

    .gg-session-card button {
        width: 100%;
    }

    .gg-welcome-banner {
        padding: 25px;
    }

    .gg-banner-om {
        display: none;
    }

    .gg-dashboard-header h1 {
        font-size: 25px;
    }

    .gg-booking-list article {
        align-items: flex-start;
        flex-direction: column;
    }

    .gg-booking-status {
        align-items: flex-start;
    }
}
`;

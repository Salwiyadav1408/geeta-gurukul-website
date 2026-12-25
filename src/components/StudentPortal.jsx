
import { useEffect, useState } from "react";

const API = "http://localhost:5000/api";

export default function StudentPortal({ setPage }) {
    const [student, setStudent] = useState(null);
    const [sessions, setSessions] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [tab, setTab] = useState("overview");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState("");

    const token = localStorage.getItem("studentToken");

    const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
    };

    const loadData = async () => {
        if (!token) {
            setPage("login");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API}/students/me`, { headers });
            const profile = await response.json();

            if (response.status === 401) {
                localStorage.removeItem("studentToken");
                setPage("login");
                return;
            }

            if (!response.ok || !profile.success) {
                throw new Error(profile.message || "Unable to load profile.");
            }

            setStudent(profile.student);

            const results = await Promise.allSettled([
                fetch(`${API}/sessions`, { headers }).then(async r => {
                    const d = await r.json();
                    if (!r.ok) throw new Error(d.message || "Sessions unavailable");
                    return d.sessions || [];
                }),
                fetch(`${API}/bookings/my`, { headers }).then(async r => {
                    const d = await r.json();
                    if (!r.ok) throw new Error(d.message || "Bookings unavailable");
                    return d.bookings || [];
                })
            ]);

            if (results[0].status === "fulfilled") {
                setSessions(results[0].value);
            } else {
                setSessions([]);
            }

            if (results[1].status === "fulfilled") {
                setBookings(results[1].value);
            } else {
                setBookings([]);
            }

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const logout = () => {
    // Clear saved student login information
    localStorage.removeItem("studentToken");
    localStorage.removeItem("student");

    // Clear student data from the current component
    setStudent(null);
    setSessions([]);
    setBookings([]);

    // Return to the public home page
    setPage("home");
};

    // const bookSession = async (id) => {
    //     setBusy(id);
    //     setError("");

    //     try {
    //         const response = await fetch(`${API}/bookings/${id}`, {
    //             method: "POST",
    //             headers
    //         });

    //         const data = await response.json();

    //         if (!response.ok || !data.success) {
    //             throw new Error(data.message || "Unable to book session.");
    //         }

    //         await loadData();
    //         setTab("bookings");

    //     } catch (err) {
    //         setError(err.message);
    //     } finally {
    //         setBusy("");
    //     }
    // };
     

const bookSession = async (id) => {
    setBusy(id);
    setError("");

    const token = localStorage.getItem("studentToken");

    try {
        const selectedSession = sessions.find(
            (session) => session._id === id
        );

        if (!selectedSession) {
            throw new Error("Session not found.");
        }

        // FREE SESSION: BOOK DIRECTLY
        if (selectedSession.accessType === "free") {
            const response = await fetch(`${API}/bookings/${id}`, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to book session.");
            }

            await loadData();
            setTab("bookings");
            return;
        }

        // PAID SESSION: CREATE RAZORPAY ORDER
        const orderResponse = await fetch(
            `${API}/payments/create-order`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    purpose: "zoom_session",
                    sessionId: id
                })
            }
        );

        const orderData = await orderResponse.json();

        if (!orderResponse.ok || !orderData.success) {
            throw new Error(
                orderData.message || "Unable to create payment order."
            );
        }

        // LOAD RAZORPAY CHECKOUT SCRIPT
        if (!window.Razorpay) {
            await new Promise((resolve, reject) => {
                const script = document.createElement("script");
                script.src = "https://checkout.razorpay.com/v1/checkout.js";

                script.onload = resolve;
                script.onerror = () =>
                    reject(new Error("Unable to load Razorpay checkout."));

                document.body.appendChild(script);
            });
        }

        setBusy("");

        // OPEN RAZORPAY CHECKOUT
        const options = {
            key: orderData.keyId,
            amount: orderData.amount,
            currency: orderData.currency,
            name: "Geeta Gurukul",
            description: selectedSession.title,
            order_id: orderData.orderId,

            handler: async function (paymentResponse) {
                try {
                    setBusy(id);
                    setError("");

                    const verifyResponse = await fetch(
                        `${API}/payments/verify`,
                        {
                            method: "POST",
                            headers: {
                                Authorization: `Bearer ${token}`,
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify(paymentResponse)
                        }
                    );

                    const verifyData = await verifyResponse.json();

                    if (!verifyResponse.ok || !verifyData.success) {
                        throw new Error(
                            verifyData.message || "Payment verification failed."
                        );
                    }

                    await loadData();
                    setTab("bookings");

                } catch (error) {
                    setError(error.message);
                } finally {
                    setBusy("");
                }
            },

            modal: {
                ondismiss: function () {
                    setBusy("");
                }
            },

            theme: {
                color: "#8b6b3f"
            }
        };

        const checkout = new window.Razorpay(options);

        checkout.on("payment.failed", function (response) {
            setError(
                response.error?.description || "Payment failed. Please try again."
            );
            setBusy("");
        });

        checkout.open();

    } catch (error) {
        setError(error.message);
        setBusy("");
    }
};

    const joinSession = async (id) => {
        setBusy(id);

        try {
            const response = await fetch(
                `${API}/bookings/join/${id}`,
                { headers }
            );

            const data = await response.json();

            if (!response.ok || !data.zoomMeetingUrl) {
                throw new Error(data.message || "Meeting link unavailable.");
            }

            window.open(data.zoomMeetingUrl, "_blank", "noopener,noreferrer");

        } catch (err) {
            setError(err.message);
        } finally {
            setBusy("");
        }
    };

    const money = amount =>
        amount == null
            ? "Price to be announced"
            : `₹${Number(amount).toLocaleString("en-IN")}`;

    const booked = id => bookings.some(b =>
        (b.session?._id || b.session) === id
    );

    if (loading) {
        return (
            <div className="portal-loading">
                <span>ॐ</span>
                <h2>Preparing your learning space</h2>
                <p>Please wait...</p>
                <style>{styles}</style>
            </div>
        );
    }

    if (!student) {
        return (
            <div className="portal-loading">
                <h2>Unable to open your account</h2>
                <p>{error}</p>
                <button onClick={() => setPage("login")}>Back to Login</button>
                <style>{styles}</style>
            </div>
        );
    }

    return (
        <div className="portal">
            <style>{styles}</style>

            <aside className="portal-sidebar">
                <div className="portal-logo">
                    <span>ॐ</span>
                    <div>
                        <strong>Geeta Gurukul</strong>
                        <small>STUDENT PORTAL</small>
                    </div>
                </div>

                <p className="portal-menu-label">YOUR SPACE</p>

                <nav>
                    <button className={tab === "overview" ? "selected" : ""}
                        onClick={() => setTab("overview")}>
                        ◈ &nbsp; Overview
                    </button>

                    <button className={tab === "sessions" ? "selected" : ""}
                        onClick={() => setTab("sessions")}>
                        ▦ &nbsp; Courses & Sessions
                    </button>

                    <button className={tab === "bookings" ? "selected" : ""}
                        onClick={() => setTab("bookings")}>
                        ◷ &nbsp; My Bookings
                    </button>

                    <button className={tab === "profile" ? "selected" : ""}
                        onClick={() => setTab("profile")}>
                        ♙ &nbsp; My Profile
                    </button>
                </nav>

                <div className="portal-sidebar-bottom">
                    <button onClick={() => setPage("home")}>↗ Visit Website</button>
                    <button onClick={logout}>Log Out ↗</button>
                </div>
            </aside>

            <main className="portal-content">
                <header className="portal-header">
                    <div>
                        <span className="portal-eyebrow">GEETA GURUKUL / STUDENT AREA</span>
                        <h1>
                            {tab === "overview" && `Namaste, ${student.fullName}!`}
                            {tab === "sessions" && "Courses & Sessions"}
                            {tab === "bookings" && "My Bookings"}
                            {tab === "profile" && "My Profile"}
                        </h1>
                        <p>Your space to learn, reflect and grow.</p>
                    </div>

                    <div className="portal-avatar">
                        {student.fullName?.charAt(0)?.toUpperCase()}
                    </div>
                </header>

                {error && <div className="portal-error">{error}</div>}

                {tab === "overview" && (
                    <>
                        <section className="portal-hero">
                            <div>
                                <span>YOUR LEARNING JOURNEY</span>
                                <h2>Learn. Reflect. Transform.</h2>
                                <p>
                                    Explore the wisdom of the Bhagavad Gita
                                    and discover practical ways to apply it
                                    in everyday life.
                                </p>
                                <button onClick={() => setTab("sessions")}>
                                    Explore Sessions →
                                </button>
                            </div>
                            <div className="portal-om">ॐ</div>
                        </section>

                        <section className="portal-stats">
                            <article>
                                <span>ACCOUNT STATUS</span>
                                <strong>{student.accountStatus || "Active"}</strong>
                            </article>
                            <article>
                                <span>AVAILABLE SESSIONS</span>
                                <strong>{sessions.length}</strong>
                            </article>
                            <article>
                                <span>MY BOOKINGS</span>
                                <strong>{bookings.length}</strong>
                            </article>
                        </section>

                        <div className="portal-heading">
                            <div>
                                <span>LEARNING SCHEDULE</span>
                                <h2>Upcoming Sessions</h2>
                            </div>
                            <button onClick={() => setTab("sessions")}>View All →</button>
                        </div>

                        {sessions.length === 0 ? (
                            <div className="portal-empty">
                                <span>◷</span>
                                <h3>No sessions scheduled yet</h3>
                                <p>New sessions will appear here when published.</p>
                            </div>
                        ) : (
                            <div className="portal-session-grid">
                                {sessions.slice(0, 3).map(session => (
                                    <SessionCard
                                        key={session._id}
                                        session={session}
                                        isBooked={booked(session._id)}
                                        busy={busy === session._id}
                                        onBook={bookSession}
                                        onJoin={joinSession}
                                        money={money}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}

                {tab === "sessions" && (
                    <>
                        <div className="portal-intro">
                            Explore our upcoming interactive Zoom sessions.
                            Each session includes its topic, description,
                            schedule and applicable fee.
                        </div>

                        {sessions.length === 0 ? (
                            <div className="portal-empty">
                                <span>▦</span>
                                <h3>Sessions coming soon</h3>
                                <p>Our upcoming sessions will be listed here.</p>
                            </div>
                        ) : (
                            <div className="portal-session-grid">
                                {sessions.map(session => (
                                    <SessionCard
                                        key={session._id}
                                        session={session}
                                        isBooked={booked(session._id)}
                                        busy={busy === session._id}
                                        onBook={bookSession}
                                        onJoin={joinSession}
                                        money={money}
                                    />
                                ))}
                            </div>
                        )}
                    </>
                )}

                {tab === "bookings" && (
                    <div className="portal-bookings">
                        {bookings.length === 0 ? (
                            <div className="portal-empty">
                                <span>◷</span>
                                <h3>No bookings yet</h3>
                                <p>Your reserved sessions will appear here.</p>
                                <button onClick={() => setTab("sessions")}>
                                    Browse Sessions
                                </button>
                            </div>
                        ) : bookings.map(booking => (
                            <article key={booking._id}>
                                <div>
                                    <h3>{booking.session?.title || "Geeta Gurukul Session"}</h3>
                                    <p>
                                        Booked: {booking.bookedAt
                                            ? new Date(booking.bookedAt).toLocaleDateString("en-IN")
                                            : "Date unavailable"}
                                    </p>
                                </div>
                                <div className="portal-booking-status">
                                    <span>{booking.bookingStatus}</span>
                                    <small>Payment: {booking.paymentStatus}</small>
                                </div>
                            </article>
                        ))}
                    </div>
                )}

                {tab === "profile" && (
                    <section className="portal-profile">
                        <div className="portal-profile-avatar">
                            {student.fullName?.charAt(0)?.toUpperCase()}
                        </div>
                        <h2>{student.fullName}</h2>
                        <p>Your registered student account</p>

                        <div className="portal-profile-detail">
                            <span>Full Name</span>
                            <strong>{student.fullName}</strong>
                        </div>
                        <div className="portal-profile-detail">
                            <span>Email Address</span>
                            <strong>{student.email}</strong>
                        </div>
                        <div className="portal-profile-detail">
                            <span>Phone Number</span>
                            <strong>{student.phone}</strong>
                        </div>
                        <div className="portal-profile-detail">
                            <span>Account Status</span>
                            <strong>{student.accountStatus || "Active"}</strong>
                        </div>
                    </section>
                )}

                <footer className="portal-footer">
                    © 2026 Geeta Gurukul · Learn with wisdom.
                </footer>
            </main>
        </div>
    );
}

function SessionCard({ session, isBooked, busy, onBook, onJoin, money }) {
    return (
        <article className="portal-session-card">
            <div className="portal-session-top">
                <span>LIVE LEARNING SESSION</span>
                <span className="portal-price">{money(session.sessionFee)}</span>
            </div>

            <h3>{session.title}</h3>

            <p className="portal-description">
                {session.description || session.topic || "Details will be announced."}
            </p>

            <div className="portal-session-info">
                <span>◷ &nbsp;
                    {session.scheduledAt
                        ? new Date(session.scheduledAt).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short"
                        })
                        : "Schedule to be announced"}
                </span>
                <span>▦ &nbsp; {session.durationMinutes || 60} minutes</span>
            </div>

            <div className="portal-session-bottom">
                {isBooked ? (
                    <button className="portal-join"
                        disabled={busy}
                        onClick={() => onJoin(session._id)}>
                        {busy ? "Please wait..." : "Join Session →"}
                    </button>
                ) : (
                    <button className="portal-book"
                        disabled={busy}
                        onClick={() => onBook(session._id)}>
                        {busy ? "Please wait..." : "Book Session →"}
                    </button>
                )}
            </div>
        </article>
    );
}

const styles = `
.portal, .portal * { box-sizing:border-box; }
.portal {
    min-height:100vh;
    display:grid;
    grid-template-columns:250px minmax(0,1fr);
    background:#f7f2e8;
    color:#253c35;
    font-family:Arial,sans-serif;
}
.portal-sidebar {
    background:#123c36;
    color:white;
    padding:30px 20px;
    display:flex;
    flex-direction:column;
    min-height:100vh;
}
.portal-logo {display:flex;align-items:center;gap:12px;padding-bottom:28px;border-bottom:1px solid #ffffff25}
.portal-logo>span {font:40px Georgia;color:#d6b45c}
.portal-logo strong {font:19px Georgia;display:block}
.portal-logo small {font-size:9px;letter-spacing:2px;color:#d6b45c}
.portal-menu-label {font-size:10px;letter-spacing:2px;color:#bdb9aa;margin:35px 0 14px}
.portal-sidebar nav {display:grid;gap:8px}
.portal-sidebar button {border:0;background:transparent;color:#e9e5d9;text-align:left;padding:14px;border-radius:7px;cursor:pointer;font-size:13px}
.portal-sidebar nav button:hover,.portal-sidebar nav button.selected {background:#ffffff19;color:#e4c574}

.portal-sidebar-bottom {
    margin-top: auto;
    display: grid;
    gap: 8px;
    padding-top: 25px;
    border-top: 1px solid #ffffff25;
}

.portal-sidebar-bottom button {
    width: 100%;
    padding: 13px 15px;
    border: 1px solid rgba(255,255,255,0.18);
    border-radius: 7px;
    background: rgba(255,255,255,0.07);
    color: #f1e8d5;
    font-size: 13px;
    font-weight: 600;
    text-align: left;
    cursor: pointer;
    transition: all 0.25s ease;
}

.portal-sidebar-bottom button:hover {
    background: #d6b45c;
    color: #123c36;
    border-color: #d6b45c;
}


.portal-content {min-width:0;padding:42px clamp(20px,5%,70px)}
.portal-header {display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:35px}
.portal-eyebrow,.portal-heading>div>span {font-size:10px;letter-spacing:2px;font-weight:bold;color:#a47e2d}
.portal-header h1 {font:clamp(27px,3vw,38px) Georgia;color:#123c36;margin:12px 0}
.portal-header p {font-size:13px;color:#817d72}
.portal-avatar,.portal-profile-avatar {width:55px;height:55px;border-radius:50%;display:grid;place-items:center;background:#123c36;color:#e4c574;font:26px Georgia;flex-shrink:0}
.portal-hero {background:#123c36;color:white;border-radius:13px;padding:38px;display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:25px}
.portal-hero>div:first-child {max-width:580px}
.portal-hero span {font-size:10px;letter-spacing:2px;color:#d6b45c}
.portal-hero h2 {font:34px Georgia;color:#e4c574;margin:15px 0}
.portal-hero p {font-size:14px;line-height:1.8;color:#e6e1d5}
.portal-hero button {padding:12px 17px;border:1px solid #d6b45c;background:transparent;color:#e4c574;border-radius:5px;cursor:pointer;margin-top:10px}
.portal-om {font:100px Georgia;color:#ffffff30}
.portal-stats {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-bottom:40px}
.portal-stats article {background:#fffdf8;border:1px solid #e9dfce;border-radius:10px;padding:22px}
.portal-stats span {display:block;font-size:10px;letter-spacing:1px;color:#898477;font-weight:bold}
.portal-stats strong {display:block;font:28px Georgia;color:#123c36;margin-top:13px;text-transform:capitalize}
.portal-heading {display:flex;align-items:center;justify-content:space-between;gap:15px;margin-bottom:20px}
.portal-heading h2 {font:26px Georgia;color:#123c36;margin:8px 0}
.portal-heading button {border:0;background:transparent;color:#98752c;cursor:pointer}
.portal-intro {padding:22px;background:#fffdf8;border:1px solid #e9dfce;border-radius:9px;margin-bottom:22px;color:#777469;font-size:14px;line-height:1.7}
.portal-session-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.portal-session-card {background:#fffdf8;border:1px solid #e7ddcc;border-radius:11px;padding:23px;display:flex;flex-direction:column;min-width:0}
.portal-session-top {display:flex;justify-content:space-between;gap:10px;align-items:center}
.portal-session-top>span:first-child {font-size:9px;letter-spacing:1.5px;color:#a47e2d;font-weight:bold}
.portal-price {font:19px Georgia;color:#123c36}
.portal-session-card h3 {font:22px Georgia;color:#123c36;margin:22px 0 10px}
.portal-description {font-size:13px;color:#777469;line-height:1.8;min-height:48px}
.portal-session-info {display:grid;gap:9px;margin:18px 0;padding:15px 0;border-top:1px solid #eee5d7;border-bottom:1px solid #eee5d7;color:#777469;font-size:12px}
.portal-session-bottom {margin-top:auto}
.portal-book,.portal-join {width:100%;padding:13px;border:0;border-radius:6px;background:#123c36;color:white;font-weight:bold;cursor:pointer}
.portal-join {background:#a47e2d}
.portal-book:disabled,.portal-join:disabled {opacity:.5;cursor:wait}
.portal-empty {background:#fffdf8;border:1px dashed #d9cba9;border-radius:11px;padding:45px 20px;text-align:center}
.portal-empty>span {font-size:32px;color:#b28d3e}
.portal-empty h3 {font:22px Georgia;color:#123c36}
.portal-empty p {font-size:13px;color:#817d72;line-height:1.7}
.portal-empty button {background:#123c36;color:white;border:0;padding:12px 18px;border-radius:5px;cursor:pointer}
.portal-bookings {display:grid;gap:14px}
.portal-bookings article {display:flex;justify-content:space-between;align-items:center;gap:20px;background:#fffdf8;border:1px solid #e9dfce;padding:22px;border-radius:9px}
.portal-bookings h3 {font:20px Georgia;color:#123c36}
.portal-bookings p,.portal-booking-status small {font-size:12px;color:#817d72}
.portal-booking-status {display:grid;gap:7px;text-align:right;color:#26734d;font-size:13px;text-transform:capitalize}
.portal-profile {max-width:650px;margin:auto;background:#fffdf8;border:1px solid #e9dfce;border-radius:12px;padding:35px}
.portal-profile-avatar {width:75px;height:75px;font-size:34px;margin:auto}
.portal-profile h2,.portal-profile>p {text-align:center}
.portal-profile h2 {font:27px Georgia;color:#123c36;margin:17px 0 5px}
.portal-profile>p {font-size:13px;color:#817d72;margin-bottom:25px}
.portal-profile-detail {padding:17px 0;border-top:1px solid #eee5d7;display:grid;gap:7px}
.portal-profile-detail span {font-size:12px;color:#817d72}
.portal-profile-detail strong {font-size:14px;color:#123c36;overflow-wrap:anywhere}
.portal-error {background:#fff0ed;border:1px solid #e9c2ba;color:#a43d32;padding:14px;border-radius:7px;margin-bottom:20px;font-size:13px}
.portal-footer {text-align:center;color:#817d72;font-size:11px;border-top:1px solid #e7ddcc;padding:25px;margin-top:45px}
.portal-loading {min-height:100vh;background:#f7f2e8;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#123c36;text-align:center}
.portal-loading>span {font:55px Georgia;color:#b28d3e}
.portal-loading h2 {font:25px Georgia}
.portal-loading p {color:#817d72}
.portal-loading button {padding:12px 20px;background:#123c36;color:white;border:0;border-radius:5px;cursor:pointer}
@media(max-width:900px) {
    .portal {grid-template-columns:1fr}
    .portal-sidebar {min-height:auto}
    .portal-sidebar nav {display:flex;flex-wrap:wrap}
    .portal-sidebar-bottom {margin-top:15px}
    .portal-content {padding:28px 20px}
    
}
@media(max-width:600px) {
    .portal-stats,.portal-session-grid {grid-template-columns:1fr}
    .portal-om {display:none}
    .portal-hero {padding:25px}
    .portal-header h1 {font-size:26px}
    .portal-bookings article {align-items:flex-start;flex-direction:column}
    .portal-booking-status {text-align:left}
}
`;

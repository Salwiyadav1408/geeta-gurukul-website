
import { useState } from "react";

import Navbar from "./components/Navbar";
import Home from "./components/Home";
import About from "./components/About";
import Contact from "./components/Contact";
import RegistrationForm from "./components/RegistrationForm";
import StudentLogin from "./components/StudentLogin";
import StudentPortal from "./components/StudentPortal";
import AdminLogin from "./components/AdminLogin";
import AdminDashboard from "./components/AdminDashboard";

import "./styles/App.css";

function App() {
    const [page, setPage] = useState(
        localStorage.getItem("adminToken")
            ? "admin"
            : localStorage.getItem("studentToken")
                ? "dashboard"
                : "home"
    );

    const adminPages = [
        "admin",
        "admin-students",
        "admin-sessions",
        "admin-create-session",
        "admin-payments"
    ];

    const privatePages = [
        "login",
        "dashboard",
        "admin-login",
        ...adminPages
    ];

    const isPrivatePage = privatePages.includes(page);
    const isAdminPage = adminPages.includes(page);

    return (
        <div className="app-container">

            {!isPrivatePage && <Navbar setPage={setPage} />}

            {page === "home" && <Home setPage={setPage} />}
            {page === "about" && <About setPage={setPage} />}
            {page === "contact" && <Contact setPage={setPage} />}
            {page === "register" && <RegistrationForm setPage={setPage} />}

            {page === "login" && <StudentLogin setPage={setPage} />}
            {page === "dashboard" && <StudentPortal setPage={setPage} />}

            {page === "admin-login" && <AdminLogin setPage={setPage} />}

            {isAdminPage && (
                <AdminDashboard
                    setPage={setPage}
                    page={page}
                />
            )}

            {!isPrivatePage && (
                <>
                    <a
                        href="https://wa.me/919955101373"
                        className="whatsapp-float"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Contact Geeta Gurukul on WhatsApp"
                    >
                        💬
                    </a>

                    <footer className="footer">
                        © 2026 Geeta Gurukul. All rights reserved.

                        <button
                            type="button"
                            onClick={() => setPage("admin-login")}
                            className="admin-footer-link"
                        >
                            Admin
                        </button>
                    </footer>
                </>
            )}

        </div>
    );
}

export default App;



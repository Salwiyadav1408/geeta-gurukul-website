
import { useEffect, useState } from "react";
import logo from "../assets/Geeta_logo.png";

function Navbar({ setPage }) {

    const [theme, setTheme] = useState(
        localStorage.getItem("theme") || "dark"
    );

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === "dark" ? "light" : "dark");
    };

    return (
        <nav className="navbar">

            <div
                className="logo-box"
                onClick={() => setPage("home")}
                style={{ cursor: "pointer" }}
            >
                <img
                    src={logo}
                    alt="Geeta Gurukul Logo"
                    className="logo"
                />
            </div>

            <div className="nav-links">

                <button onClick={() => setPage("home")}>
                    Home
                </button>

                <button onClick={() => setPage("about")}>
                    About Us
                </button>

                <button onClick={() => setPage("contact")}>
                    Contact
                </button>

                <button
                    onClick={toggleTheme}
                    className="theme-toggle"
                >
                    {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
                </button>

                <button
                    onClick={() => setPage("register")}
                    className="btn-gold"
                >
                    Join Now
                </button>

            </div>
        </nav>
    );
}

export default Navbar;
 
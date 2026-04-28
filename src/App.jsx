import { useState } from "react";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import About from "./components/About";
import Contact from "./components/Contact"; // ✅ NEW
import "./styles/App.css";

function App() {
  const [page, setPage] = useState("home");

  return (
    <div className="app-container">
      <Navbar setPage={setPage} />

      {page === "home" && <Home setPage={setPage} />}
      {page === "about" && <About setPage={setPage} />}
      {page === "contact" && <Contact setPage={setPage} />} {/* ✅ NEW */}

      <a
  href="https://wa.me/919955101373"
  className="whatsapp-float"
  target="_blank"
>
  💬
</a>

      <footer className="footer">
        © 2026 Geeta Gurukulum
      </footer>
    </div>
  );
}

export default App;
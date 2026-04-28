import logo from "../assets/Geeta_logo.png";

function Navbar({ setPage }) {
  return (
    <nav className="navbar">

      {/* ✅ Logo (clickable) */}
      <div className="logo-box" onClick={() => setPage("home")}>
        <img 
          src={logo} 
          alt="Geeta Gurukulum Logo" 
          className="logo"
        />
      </div>

      {/* ✅ Navigation */}
      <div className="nav-links">
        <button onClick={() => setPage("home")}>Home</button>
        <button onClick={() => setPage("about")}>About Us</button>
        <button onClick={() => setPage("contact")}>Contact</button>

        <a href="#join" className="btn-gold">
          Join Now
        </a>
      </div>
    </nav>
  );
}

export default Navbar;
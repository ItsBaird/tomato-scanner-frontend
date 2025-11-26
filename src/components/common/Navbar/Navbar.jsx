import { useNavigate } from "react-router-dom";
import "./Navbar.css"

const Navbar = () => {
  const navigate = useNavigate();

  return (
    <header className="header">
      <h1 className="app-title">Tomato Scanner</h1>
      <nav className="nav">
        <button className="nav-btn" onClick={() => navigate("/")}>
          Home
        </button>

        <button className="nav-btn" onClick={() => navigate("/history")}>
          History
        </button>
      </nav>
    </header>
  );
};

export default Navbar;
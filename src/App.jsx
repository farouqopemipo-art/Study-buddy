import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import PublicStudy from "./pages/PublicStudy";
import "./index.css";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        <span className="logo-icon">◈</span>
        <span className="logo-text">Study<span className="logo-accent">Buddy</span></span>
      </Link>
      <div className="nav-tagline">AI-Powered Learning</div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<PublicStudy />} />
          </Routes>
        </main>
        <footer className="footer">
          <p>Powered by <span className="footer-brand">Claude AI</span> · StudyBuddy</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

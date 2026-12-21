import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/authContext";
import { useState, useEffect } from "react";
import { Icon, Flower } from "../icons/Icons";
import "../../css/Header.css";

export default function Header() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setShowMobileMenu(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
      setShowMobileMenu(false);
    } catch {}
  };

  const handleNavigation = (path) => {
    navigate(path);
    setShowMobileMenu(false);
  };

  const isStaff =
    currentUser &&
    (currentUser.role === "staff" || currentUser.role === "admin");

  const navItems = [
    { to: "/", label: "Calendar", icon: "calendar" },
    { to: "/profile", label: "My Profile", icon: "bookmark" },
  ];

  return (
    <header className="site-header">
      <div className="wrap site-header-inner">
        <Link to="/" className="site-brand" aria-label="Palace Events home">
          <Flower className="site-brand-flower" />
          <span className="site-brand-text">
            Palace Events<span className="site-brand-dot">.</span>
          </span>
        </Link>

        {!isMobile && (
          <nav aria-label="Main" className="site-nav">
            {navItems.map(({ to, label, icon }) => (
              <Link key={to} to={to} className="site-nav-link">
                <Icon name={icon} className="icon" /> {label}
              </Link>
            ))}
          </nav>
        )}

        <div className="site-actions">
          {!isMobile && (
            <>
              {isStaff && (
                <Link to="/create-event" className="btn-primary">
                  <Icon name="plus" className="icon" /> Create an event
                </Link>
              )}
              {currentUser ? (
                <button onClick={handleLogout} className="btn-secondary">
                  Log out
                </button>
              ) : (
                <>
                  <Link to="/login" className="btn-secondary">
                    <Icon name="user" className="icon" /> Sign in
                  </Link>
                  <Link to="/register" className="btn-primary">
                    Register
                  </Link>
                </>
              )}
            </>
          )}

          {isMobile && (
            <div className="mobile-menu-container">
              <button
                className="hamburger-btn"
                onClick={() => setShowMobileMenu((v) => !v)}
                aria-label="Toggle menu"
                aria-expanded={showMobileMenu}
              >
                <span />
                <span />
                <span />
              </button>

              {showMobileMenu && (
                <div className="mobile-dropdown" role="menu">
                  {navItems.map(({ to, label, icon }) => (
                    <button
                      key={to}
                      onClick={() => handleNavigation(to)}
                      className="mobile-menu-btn"
                    >
                      <Icon name={icon} className="icon" /> {label}
                    </button>
                  ))}

                  {isStaff && (
                    <button
                      onClick={() => handleNavigation("/create-event")}
                      className="mobile-menu-btn mobile-menu-primary"
                    >
                      <Icon name="plus" className="icon" /> Create an event
                    </button>
                  )}

                  {currentUser ? (
                    <button
                      onClick={handleLogout}
                      className="mobile-menu-btn mobile-menu-secondary"
                    >
                      Log out
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => handleNavigation("/login")}
                        className="mobile-menu-btn"
                      >
                        <Icon name="user" className="icon" /> Sign in
                      </button>
                      <button
                        onClick={() => handleNavigation("/register")}
                        className="mobile-menu-btn mobile-menu-primary"
                      >
                        Register
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

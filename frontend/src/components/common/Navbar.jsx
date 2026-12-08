import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  // Close menu on Escape key press for keyboard accessibility
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        closeMobileMenu();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleLogout = async () => {
    await logout();
    closeMobileMenu();
    navigate('/');
  };

  return (
    <header className="navbar-header" role="banner">
      <div className="container navbar-container">
        {/* Brand / Logo */}
        <Link to="/" className="navbar-brand" onClick={closeMobileMenu} aria-label="InsureAssist Home">
          <div className="brand-logo-mark" aria-hidden="true">
            <svg className="brand-svg" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2L4 5.5v6.5C4 17 7.5 21.5 12 22.5c4.5-1 8-5.5 8-10.5V5.5L12 2z"
                fill="#1d4ed8"
                fillOpacity="0.12"
                stroke="#1d4ed8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M8.5 12.2l2.5 2.5 4.8-4.8"
                stroke="#059669"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="brand-text-group">
            <span className="brand-title">InsureAssist</span>
            <span className="brand-tagline">Understand Insurance. Make Confident Decisions.</span>
          </div>
        </Link>

        {/* Mobile Menu Backdrop */}
        {mobileMenuOpen && (
          <div
            className="navbar-backdrop"
            onClick={closeMobileMenu}
            aria-hidden="true"
          />
        )}

        {/* Hamburger Mobile Toggle */}
        <button
          className={`navbar-toggle ${mobileMenuOpen ? 'open' : ''}`}
          onClick={toggleMobileMenu}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          aria-controls="primary-navigation"
          type="button"
        >
          <span className="hamburger-bar"></span>
          <span className="hamburger-bar"></span>
          <span className="hamburger-bar"></span>
        </button>

        {/* Navigation Links & Action Controls */}
        <nav
          id="primary-navigation"
          className={`navbar-nav ${mobileMenuOpen ? 'active' : ''}`}
          role="navigation"
          aria-label="Primary Navigation"
        >
          <div className="nav-links">
            <NavLink
              to="/"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              onClick={closeMobileMenu}
              end
            >
              <span>Home</span>
            </NavLink>
            <NavLink
              to="/health"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              onClick={closeMobileMenu}
            >
              <span>Health Insurance</span>
            </NavLink>
            <NavLink
              to="/agriculture"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              onClick={closeMobileMenu}
            >
              <span>Agricultural Insurance</span>
            </NavLink>
            <NavLink
              to="/compare"
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              onClick={closeMobileMenu}
            >
              <span>Compare</span>
            </NavLink>

            {user && (
              <>
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  onClick={closeMobileMenu}
                >
                  <span>Dashboard</span>
                </NavLink>
                <NavLink
                  to="/profile"
                  className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
                  onClick={closeMobileMenu}
                >
                  <span>My Policies</span>
                </NavLink>
              </>
            )}
          </div>

          <div className="nav-actions">
            {user ? (
              <div className="auth-user-cluster">
                <Link
                  to="/profile"
                  className="user-profile-badge"
                  onClick={closeMobileMenu}
                  title="View your portfolio and account profile"
                >
                  <div className="user-avatar-circle" aria-hidden="true">
                    {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div className="user-meta-text">
                    <span className="user-display-name">{user.fullName}</span>
                    <span className="user-role-label">Member</span>
                  </div>
                </Link>
                <button
                  type="button"
                  className="btn-signout"
                  onClick={handleLogout}
                  title="Sign out of your account"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="visitor-auth-group">
                <Link
                  to="/login"
                  className="btn btn-outline btn-sm nav-btn-signin"
                  onClick={closeMobileMenu}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-sm nav-btn-getstarted"
                  onClick={closeMobileMenu}
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

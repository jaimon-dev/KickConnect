import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAvatarInitials, getAvatarColor } from '../utils/helpers';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { to: '/matches', label: 'Matches', icon: '⚽' },
    { to: '/players', label: 'Players', icon: '👥' },
    { to: '/host', label: 'Host Match', icon: '🏟️', highlight: true },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="navbar-logo-icon">⚽</span>
          <span className="navbar-logo-text">Kick<span>Connect</span></span>
        </Link>

        {/* Desktop Nav */}
        <div className="navbar-links">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`navbar-link ${location.pathname === link.to ? 'active' : ''} ${link.highlight ? 'highlight' : ''}`}
            >
              <span className="navbar-link-icon">{link.icon}</span>
              {link.label}
            </Link>
          ))}
        </div>

        {/* Auth */}
        <div className="navbar-auth">
          {user ? (
            <div className="navbar-user" onClick={() => setMenuOpen(!menuOpen)}>
              <div
                className="navbar-avatar"
                style={{ background: getAvatarColor(user.name) }}
              >
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} />
                ) : (
                  getAvatarInitials(user.name)
                )}
              </div>
              <span className="navbar-username">{user.name.split(' ')[0]}</span>
              <span className="navbar-caret">▾</span>

              {menuOpen && (
                <div className="navbar-dropdown">
                  <Link to="/profile" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                    <span>👤</span> My Profile
                  </Link>
                  <Link to="/my-matches" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                    <span>📋</span> My Matches
                  </Link>
                  <div className="dropdown-divider" />
                  <button className="dropdown-item danger" onClick={handleLogout}>
                    <span>🚪</span> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="navbar-auth-buttons">
              <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Join Now</Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className={`navbar-hamburger ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span /><span /><span />
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="navbar-mobile-menu">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`mobile-link ${link.highlight ? 'highlight' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {link.icon} {link.label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to="/profile" className="mobile-link" onClick={() => setMenuOpen(false)}>👤 My Profile</Link>
              <Link to="/my-matches" className="mobile-link" onClick={() => setMenuOpen(false)}>📋 My Matches</Link>
              <button className="mobile-link danger-link" onClick={handleLogout}>🚪 Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="mobile-link" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="mobile-link highlight" onClick={() => setMenuOpen(false)}>Join Now</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;

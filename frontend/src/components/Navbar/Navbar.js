import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  UserCheck,
  Settings,
  LogOut,
  Menu,
  X,
  LogIn,
  UserPlus,
  ChevronDown,
  HelpCircle,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import './Navbar.css';

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'C';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const closeAllMenus = () => {
    setMobileMenuOpen(false);
    setDropdownOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    closeAllMenus();
    showToast('You have been logged out securely.', 'info');
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link
          to={isAuthenticated ? '/dashboard' : '/'}
          className="navbar-brand"
          onClick={closeAllMenus}
        >
          <span className="navbar-logo-badge">
            <ShieldCheck size={20} strokeWidth={2.2} />
          </span>
          <div className="navbar-brand-text">
            <span className="navbar-title">SchemeSaathi</span>
            <span className="navbar-subtitle">Citizen Assistance Platform</span>
          </div>
        </Link>

        <button
          type="button"
          className="navbar-mobile-toggle"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav className={`navbar-nav ${mobileMenuOpen ? 'navbar-nav-open' : ''}`}>
          {isAuthenticated ? (
            <>
              <div className="navbar-links-group">
                <NavLink
                  to="/dashboard"
                  className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                  onClick={closeAllMenus}
                >
                  <LayoutDashboard size={16} />
                  <span>Dashboard</span>
                </NavLink>
                <NavLink
                  to="/profile"
                  className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                  onClick={closeAllMenus}
                >
                  <UserCheck size={16} />
                  <span>My Profile</span>
                </NavLink>
                <NavLink
                  to="/help"
                  className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                  onClick={closeAllMenus}
                >
                  <HelpCircle size={16} />
                  <span>Help</span>
                </NavLink>
              </div>

              {/* Desktop Profile Dropdown */}
              <div className="navbar-profile-dropdown" ref={dropdownRef}>
                <button
                  type="button"
                  className="profile-trigger-btn"
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                >
                  <span className="profile-avatar">{getInitials(user?.fullName)}</span>
                  <span className="profile-trigger-name">{user?.fullName || 'Citizen'}</span>
                  <ChevronDown
                    size={16}
                    className={`profile-chevron ${dropdownOpen ? 'profile-chevron-open' : ''}`}
                  />
                </button>

                {dropdownOpen && (
                  <div className="profile-dropdown-menu" role="menu">
                    <div className="dropdown-user-header">
                      <span className="dropdown-user-fullname">{user?.fullName}</span>
                      <span className="dropdown-user-email">{user?.email}</span>
                    </div>
                    <div className="dropdown-divider" />
                    <Link
                      to="/dashboard"
                      className="dropdown-item"
                      role="menuitem"
                      onClick={closeAllMenus}
                    >
                      <LayoutDashboard size={16} />
                      <span>Citizen Dashboard</span>
                    </Link>
                    <Link
                      to="/profile"
                      className="dropdown-item"
                      role="menuitem"
                      onClick={closeAllMenus}
                    >
                      <UserCheck size={16} />
                      <span>View &amp; Manage Profile</span>
                    </Link>
                    <Link
                      to="/settings"
                      className="dropdown-item"
                      role="menuitem"
                      onClick={closeAllMenus}
                    >
                      <Settings size={16} />
                      <span>Account Settings</span>
                    </Link>
                    <div className="dropdown-divider" />
                    <button
                      type="button"
                      className="dropdown-item dropdown-item-danger"
                      role="menuitem"
                      onClick={handleLogout}
                    >
                      <LogOut size={16} />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile Profile Quick Actions */}
              <div className="navbar-mobile-account">
                <NavLink
                  to="/settings"
                  className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                  onClick={closeAllMenus}
                >
                  <Settings size={16} />
                  <span>Account Settings</span>
                </NavLink>
                <div className="navbar-mobile-user-row">
                  <div className="mobile-user-meta">
                    <span className="profile-avatar">{getInitials(user?.fullName)}</span>
                    <div>
                      <div className="mobile-user-name">{user?.fullName}</div>
                      <div className="mobile-user-email">{user?.email}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={handleLogout}
                  >
                    <LogOut size={15} />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="navbar-links-group">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                  onClick={closeAllMenus}
                >
                  <span>Home</span>
                </NavLink>
                <NavLink
                  to="/help"
                  className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}
                  onClick={closeAllMenus}
                >
                  <span>Help &amp; FAQs</span>
                </NavLink>
              </div>
              <div className="navbar-auth-actions">
                <Link
                  to="/login"
                  className="btn btn-secondary btn-sm"
                  onClick={closeAllMenus}
                >
                  <LogIn size={15} />
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary btn-sm"
                  onClick={closeAllMenus}
                >
                  <UserPlus size={15} />
                  <span>Register</span>
                </Link>
              </div>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;

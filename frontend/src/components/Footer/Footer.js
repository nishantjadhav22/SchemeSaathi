import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import './Footer.css';

const Footer = () => {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-logo-row">
            <ShieldCheck size={18} className="footer-icon" />
            <span className="footer-title">SchemeSaathi</span>
          </div>
          <p className="footer-desc">
            Smart Government Scheme Finder &amp; Beneficiary Assistance Platform. Secure citizen
            registration and profile management portal.
          </p>
        </div>

        <div className="footer-links">
          <h4 className="footer-heading">Portal Links</h4>
          {isAuthenticated ? (
            <>
              <Link to="/dashboard">Citizen Dashboard</Link>
              <Link to="/profile">My Profile</Link>
              <Link to="/settings">Account Settings</Link>
            </>
          ) : (
            <>
              <Link to="/">Home</Link>
              <Link to="/login">Citizen Login</Link>
              <Link to="/register">Citizen Registration</Link>
            </>
          )}
        </div>

        <div className="footer-security">
          <h4 className="footer-heading">Data Privacy</h4>
          <p className="footer-security-note">
            <Lock size={14} />
            <span>
              Protected with encrypted passwords and HTTP-only session authentication. Only
              essential scheme eligibility details are collected.
            </span>
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <span>&copy; {new Date().getFullYear()} SchemeSaathi. Module 1: Citizen Profile Portal.</span>
          <span>Government-Tech Citizen Assistance Initiative</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

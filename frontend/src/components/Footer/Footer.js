import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import './Footer.css';

const Footer = () => {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="site-footer">
      <div className="container footer-top">
        {/* Column 1 - Brand Section */}
        <div className="footer-brand-col">
          <div className="footer-brand-row">
            <span className="footer-logo-badge">
              <ShieldCheck size={19} strokeWidth={2.2} />
            </span>
            <span className="footer-brand-name">SchemeSaathi</span>
          </div>
          <p className="footer-brand-desc">
            Making government schemes easier to discover, understand and access.
          </p>
          <div className="footer-trust-pill">
            <Lock size={14} />
            <span>Citizen Beneficiary &amp; Profile Platform</span>
          </div>
        </div>

        {/* Column 2 - Quick Links */}
        <div className="footer-col">
          <h4 className="footer-col-title">Quick Links</h4>
          <ul className="footer-link-list">
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/#how-it-works">How It Works</Link>
            </li>
            <li>
              <Link to="/#categories">Explore Categories</Link>
            </li>
            <li>
              <Link to={isAuthenticated ? '/dashboard' : '/login'}>
                {isAuthenticated ? 'Citizen Dashboard' : 'Citizen Login'}
              </Link>
            </li>
            <li>
              <Link to={isAuthenticated ? '/profile' : '/register'}>
                {isAuthenticated ? 'My Citizen Profile' : 'Citizen Registration'}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3 - Services */}
        <div className="footer-col">
          <h4 className="footer-col-title">Services</h4>
          <ul className="footer-link-list">
            <li>
              <Link to={isAuthenticated ? '/profile/create' : '/register'}>
                Citizen Profile Setup
              </Link>
            </li>
            <li>
              <Link to={isAuthenticated ? '/dashboard' : '/login'}>
                Profile Readiness Tracker
              </Link>
            </li>
            <li className="footer-upcoming-item">
              <span>Scheme Discovery</span>
              <span className="footer-status-tag">Module 2</span>
            </li>
            <li className="footer-upcoming-item">
              <span>Eligibility Checker</span>
              <span className="footer-status-tag">Module 2</span>
            </li>
            <li className="footer-upcoming-item">
              <span>AI &amp; Document Guidance</span>
              <span className="footer-status-tag">Planned</span>
            </li>
          </ul>
        </div>

        {/* Column 4 - Help & Support */}
        <div className="footer-col">
          <h4 className="footer-col-title">Help &amp; Support</h4>
          <ul className="footer-link-list">
            <li>
              <Link to="/help">Help Center</Link>
            </li>
            <li>
              <Link to="/help#faqs">FAQs</Link>
            </li>
            <li>
              <Link to="/privacy-policy">Privacy Policy</Link>
            </li>
            <li>
              <Link to="/terms">Terms &amp; Conditions</Link>
            </li>
            <li>
              <Link to="/help#contact">Contact Support</Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-divider" />

      <div className="container footer-bottom">
        <p className="footer-copyright">
          &copy; 2026 SchemeSaathi. All rights reserved.
        </p>

        <div className="footer-legal-links">
          <Link to="/privacy-policy">Privacy Policy</Link>
          <span className="footer-dot" aria-hidden="true">&bull;</span>
          <Link to="/terms">Terms &amp; Conditions</Link>
        </div>

        <p className="footer-tagline">Simplifying access to government benefits.</p>
      </div>
    </footer>
  );
};

export default Footer;

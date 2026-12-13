import React from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  UserPlus,
  LogIn,
  ClipboardCheck,
  Lock,
  Layers,
  ArrowRight,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import './HomePage.css';

const HomePage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="container hero-inner">
          <div className="hero-badge">
            <ShieldCheck size={16} />
            <span>SchemeSaathi Citizen Portal &bull; Module 1</span>
          </div>
          <h1 className="hero-title">
            Smart Government Scheme Finder &amp; Beneficiary Assistance Platform
          </h1>
          <p className="hero-subtitle">
            Create your secure citizen profile once with essential demographic, financial,
            education, and occupation details to prepare for personalized government scheme
            assistance.
          </p>

          <div className="hero-actions">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn btn-primary hero-btn">
                <span>Go to Citizen Dashboard</span>
                <ArrowRight size={18} />
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary hero-btn">
                  <UserPlus size={18} />
                  <span>Register as Citizen</span>
                </Link>
                <Link to="/login" className="btn btn-secondary hero-btn">
                  <LogIn size={18} />
                  <span>Citizen Login</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <div className="features-header">
            <h2>Built for Simplicity, Security &amp; Accuracy</h2>
            <p>Everything needed to register, verify, and maintain your citizen beneficiary profile.</p>
          </div>

          <div className="features-grid">
            <div className="card feature-card">
              <div className="feature-icon-box">
                <Lock size={22} />
              </div>
              <h3>Secure Authentication</h3>
              <p>
                Industry-standard password hashing, strong credential validation, and HTTP-only
                session cookies protect your citizen account.
              </p>
            </div>

            <div className="card feature-card">
              <div className="feature-icon-box">
                <Layers size={22} />
              </div>
              <h3>Guided 5-Step Profile</h3>
              <p>
                Step-by-step intake for personal, financial, education, occupation, and optional
                eligibility details with automatic age calculation.
              </p>
            </div>

            <div className="card feature-card">
              <div className="feature-icon-box">
                <ClipboardCheck size={22} />
              </div>
              <h3>Live Completion Tracking</h3>
              <p>
                Monitor your profile completion percentage, identify missing required fields, and
                update your details anytime from your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

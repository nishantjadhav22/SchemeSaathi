import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, FileText } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import './LegalPage.css';

export const PrivacyPolicyPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="legal-page">
      <div className="container legal-container">
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="back-link">
          <ArrowLeft size={16} /> {isAuthenticated ? 'Back to Dashboard' : 'Back to Home'}
        </Link>

        <article className="card legal-card">
          <div className="legal-header">
            <ShieldCheck size={24} className="legal-icon" />
            <div>
              <h1>Privacy Policy</h1>
              <span>Effective 2026 &bull; SchemeSaathi Citizen Portal</span>
            </div>
          </div>

          <section className="legal-section">
            <h2>1. Information We Collect</h2>
            <p>
              SchemeSaathi collects only essential registration details (full name, email address,
              optional mobile number) and structured citizen profile inputs (state, district,
              date of birth, income, education, occupation, and clearly optional category/family
              details) needed to evaluate scheme eligibility.
            </p>
          </section>

          <section className="legal-section">
            <h2>2. Password &amp; Session Security</h2>
            <p>
              Passwords are never stored in plain text and are hashed using bcrypt before database
              persistence. Authentication sessions use HTTP-only JWT cookies so credentials are not
              exposed to browser scripts.
            </p>
          </section>

          <section className="legal-section">
            <h2>3. Access Control &amp; Ownership</h2>
            <p>
              Each citizen can only view or update their own profile record. SchemeSaathi does not
              sell or share citizen profile data with unauthorized third parties.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
};

export const TermsPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="legal-page">
      <div className="container legal-container">
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="back-link">
          <ArrowLeft size={16} /> {isAuthenticated ? 'Back to Dashboard' : 'Back to Home'}
        </Link>

        <article className="card legal-card">
          <div className="legal-header">
            <FileText size={24} className="legal-icon" />
            <div>
              <h1>Terms &amp; Conditions</h1>
              <span>Effective 2026 &bull; SchemeSaathi Citizen Portal</span>
            </div>
          </div>

          <section className="legal-section">
            <h2>1. Citizen Account Responsibilities</h2>
            <p>
              You agree to provide accurate demographic, income, education, and occupation
              information when creating your SchemeSaathi profile and to maintain the
              confidentiality of your login credentials.
            </p>
          </section>

          <section className="legal-section">
            <h2>2. Platform Purpose</h2>
            <p>
              SchemeSaathi is a citizen assistance and profile readiness platform. Final scheme
              approvals, document verification, and benefit disbursements are governed solely by the
              respective government departments and official portals.
            </p>
          </section>

          <section className="legal-section">
            <h2>3. Updates to Profile Data</h2>
            <p>
              Citizens may review and update their stored profile information anytime through the
              Profile Management workflow.
            </p>
          </section>
        </article>
      </div>
    </div>
  );
};

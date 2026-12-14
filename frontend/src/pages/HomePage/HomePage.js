import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  UserPlus,
  LogIn,
  ArrowRight,
  Search,
  GraduationCap,
  Sprout,
  Briefcase,
  HeartPulse,
  Landmark,
  Users,
  CheckCircle2,
  Lock,
  Layers,
  FileCheck2,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import './HomePage.css';

const SCHEME_CATEGORIES = [
  {
    id: 'education',
    title: 'Education & Scholarships',
    icon: GraduationCap,
    criteria: 'Qualification, Current Status, Course & Income',
    summary: 'Post-matric scholarships, tuition waivers, and skill training fellowships.',
  },
  {
    id: 'agriculture',
    title: 'Agriculture & Farmer Support',
    icon: Sprout,
    criteria: 'Occupation (Farmer), State, District & Income',
    summary: 'Crop insurance, input subsidies, and direct farmer income support.',
  },
  {
    id: 'employment',
    title: 'Employment & MSME Credit',
    icon: Briefcase,
    criteria: 'Occupation, Age, State & Family Income',
    summary: 'Self-employment loans, artisan toolkits, and startup seed assistance.',
  },
  {
    id: 'healthcare',
    title: 'Healthcare & Insurance',
    icon: HeartPulse,
    criteria: 'Annual Family Income, Age & Family Size',
    summary: 'Cashless hospital cover, maternal care benefits, and disability aids.',
  },
  {
    id: 'social',
    title: 'Social Security & Pension',
    icon: Users,
    criteria: 'Age, Social Category, Disability & Marital Status',
    summary: 'Senior citizen pensions, widow support, and disability allowances.',
  },
  {
    id: 'housing',
    title: 'Housing & Civic Welfare',
    icon: Landmark,
    criteria: 'State, District, Family Income & Category',
    summary: 'Affordable housing subsidies, rural sanitation, and utility connections.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Create Citizen Account',
    description:
      'Register securely with your name, email, optional mobile number, and a strong encrypted password.',
  },
  {
    step: '02',
    title: 'Complete 5-Step Profile',
    description:
      'Enter personal, financial, education, occupation, and optional family details with automatic age calculation.',
  },
  {
    step: '03',
    title: 'Track Profile Readiness',
    description:
      'Monitor your profile completion percentage, inspect missing fields, and update details anytime.',
  },
  {
    step: '04',
    title: 'Scheme Discovery (Module 2)',
    description:
      'Your verified Module 1 profile prepares your account for personalized scheme matching in Module 2.',
  },
];

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const [categoryQuery, setCategoryQuery] = useState('');

  const filteredCategories = SCHEME_CATEGORIES.filter((cat) => {
    const q = categoryQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      cat.title.toLowerCase().includes(q) ||
      cat.criteria.toLowerCase().includes(q) ||
      cat.summary.toLowerCase().includes(q)
    );
  });

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-content">
            <div className="hero-badge">
              <ShieldCheck size={15} />
              <span>SchemeSaathi Citizen Portal &bull; Module 1</span>
            </div>
            <h1 className="hero-title">
              Smart Government Scheme Finder &amp; Beneficiary Assistance Platform
            </h1>
            <p className="hero-subtitle">
              Build one verified citizen profile covering your demographic, income, education, and
              occupation details—securely stored and ready to power personalized government scheme
              discovery.
            </p>

            <div className="hero-actions">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard" className="btn btn-primary btn-lg">
                    <span>Go to Citizen Dashboard</span>
                    <ArrowRight size={17} />
                  </Link>
                  <Link to="/profile" className="btn btn-secondary btn-lg">
                    <span>View My Profile</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary btn-lg">
                    <UserPlus size={17} />
                    <span>Register as Citizen</span>
                  </Link>
                  <Link to="/login" className="btn btn-secondary btn-lg">
                    <LogIn size={17} />
                    <span>Citizen Login</span>
                  </Link>
                </>
              )}
            </div>

            <div className="hero-trust-strip">
              <span>
                <Lock size={14} /> Encrypted passwords
              </span>
              <span>
                <ShieldCheck size={14} /> HTTP-only session cookies
              </span>
              <span>
                <FileCheck2 size={14} /> Minimal data collection
              </span>
            </div>
          </div>

          <aside className="card hero-panel" aria-label="Citizen Profile Intake Overview">
            <div className="hero-panel-header">
              <div>
                <span className="hero-panel-eyebrow">Module 1 Intake</span>
                <h2>5-Step Citizen Profile</h2>
              </div>
              <span className="hero-panel-badge">Ready to Setup</span>
            </div>

            <ol className="hero-step-list">
              <li>
                <span className="hero-step-num">1</span>
                <div>
                  <strong>Personal Information</strong>
                  <span>Name, DOB (auto age), State &amp; District</span>
                </div>
              </li>
              <li>
                <span className="hero-step-num">2</span>
                <div>
                  <strong>Financial Information</strong>
                  <span>Annual family income &amp; income bracket</span>
                </div>
              </li>
              <li>
                <span className="hero-step-num">3</span>
                <div>
                  <strong>Education Information</strong>
                  <span>Qualification, status &amp; course stream</span>
                </div>
              </li>
              <li>
                <span className="hero-step-num">4</span>
                <div>
                  <strong>Occupation Information</strong>
                  <span>Student, Farmer, Employee, Business &amp; more</span>
                </div>
              </li>
              <li>
                <span className="hero-step-num">5</span>
                <div>
                  <strong>Additional Details (Optional)</strong>
                  <span>Social category, PwD &amp; family context</span>
                </div>
              </li>
            </ol>
          </aside>
        </div>
      </section>

      {/* Scheme Categories Preview & Filter Section */}
      <section id="categories" className="categories-section">
        <div className="container">
          <div className="section-top-bar">
            <div className="section-heading-block">
              <span className="section-eyebrow">Eligibility Alignment</span>
              <h2>Government Scheme Categories</h2>
              <p>
                Explore the welfare sectors your SchemeSaathi citizen profile prepares you for.
                Automated scheme matching launches in Module 2.
              </p>
            </div>

            <div className="category-search-box">
              <Search size={17} className="category-search-icon" />
              <input
                type="search"
                className="form-input category-search-input"
                placeholder="Filter categories (e.g. Farmer, Education, Health)"
                value={categoryQuery}
                onChange={(e) => setCategoryQuery(e.target.value)}
                aria-label="Filter scheme categories"
              />
            </div>
          </div>

          {filteredCategories.length === 0 ? (
            <div className="card category-empty-state">
              <p>No scheme categories match &ldquo;{categoryQuery}&rdquo;.</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setCategoryQuery('')}
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="categories-grid">
              {filteredCategories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <article key={cat.id} className="card category-card">
                    <div className="category-card-top">
                      <span className="category-icon-box">
                        <Icon size={20} />
                      </span>
                      <h3>{cat.title}</h3>
                    </div>
                    <p className="category-summary">{cat.summary}</p>
                    <div className="category-criteria">
                      <span>Profile inputs used:</span>
                      <strong>{cat.criteria}</strong>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="how-section">
        <div className="container">
          <div className="section-heading-block how-header">
            <span className="section-eyebrow">Workflow</span>
            <h2>How SchemeSaathi Works</h2>
            <p>A clear, structured process designed for citizens across desktop and mobile.</p>
          </div>

          <div className="how-grid">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div key={item.step} className="card how-step-card">
                <span className="how-step-number">{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Benefits Split Section */}
      <section className="trust-section">
        <div className="container trust-grid">
          <div className="trust-copy">
            <span className="section-eyebrow">Privacy &amp; Reliability</span>
            <h2>Built Like a Trustworthy Public-Interest Platform</h2>
            <p>
              SchemeSaathi collects only the fields genuinely needed for beneficiary eligibility
              evaluation. Sensitive optional fields are clearly labeled and never forced.
            </p>
            <ul className="trust-checklist">
              <li>
                <CheckCircle2 size={18} />
                <span>Bcrypt password hashing and protected profile endpoints</span>
              </li>
              <li>
                <CheckCircle2 size={18} />
                <span>Strict profile ownership enforcement per citizen account</span>
              </li>
              <li>
                <CheckCircle2 size={18} />
                <span>Automatic age computation and real-time completion tracking</span>
              </li>
              <li>
                <CheckCircle2 size={18} />
                <span>Edit and update any demographic or income record anytime</span>
              </li>
            </ul>
          </div>

          <div className="card trust-roadmap-card">
            <div className="roadmap-header">
              <Layers size={19} />
              <h3>Platform Scope &amp; Readiness</h3>
            </div>
            <div className="roadmap-table">
              <div className="roadmap-row">
                <div>
                  <strong>Citizen Registration &amp; Secure Login</strong>
                  <span>JWT HTTP-only cookies &amp; session persistence</span>
                </div>
                <span className="status-pill status-live">Active</span>
              </div>
              <div className="roadmap-row">
                <div>
                  <strong>5-Step Citizen Profile Management</strong>
                  <span>Create, view, edit &amp; track missing fields</span>
                </div>
                <span className="status-pill status-live">Active</span>
              </div>
              <div className="roadmap-row">
                <div>
                  <strong>Scheme Discovery &amp; Eligibility Matching</strong>
                  <span>Personalized scheme recommendations</span>
                </div>
                <span className="status-pill status-planned">Module 2</span>
              </div>
              <div className="roadmap-row">
                <div>
                  <strong>AI &amp; Document Checklist Assistance</strong>
                  <span>Guided application support</span>
                </div>
                <span className="status-pill status-planned">Planned</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Call-to-Action Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-banner">
            <div className="cta-text">
              <h2>Ready to Set Up Your Citizen Profile?</h2>
              <p>
                Create your SchemeSaathi account in under two minutes and keep your eligibility
                profile ready.
              </p>
            </div>
            <div className="cta-actions">
              {isAuthenticated ? (
                <Link to="/dashboard" className="btn btn-secondary btn-lg">
                  <span>Open Dashboard</span>
                  <ArrowRight size={17} />
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn btn-secondary btn-lg">
                    <UserPlus size={17} />
                    <span>Create Account</span>
                  </Link>
                  <Link to="/login" className="btn btn-cta-outline btn-lg">
                    <span>Sign In</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

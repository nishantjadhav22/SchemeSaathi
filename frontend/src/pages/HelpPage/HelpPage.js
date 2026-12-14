import React from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ArrowLeft, ShieldCheck, Mail, BookOpen } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import './HelpPage.css';

const FAQS = [
  {
    q: 'What is SchemeSaathi Module 1?',
    a: 'Module 1 provides secure citizen account registration, login, session management, and a 5-step citizen profile builder so your demographic, financial, education, and occupation details are stored cleanly.',
  },
  {
    q: 'Why are some profile fields marked Optional?',
    a: 'SchemeSaathi follows minimal data collection principles. Optional details such as gender, institution name, social category, disability information, and family details only need to be provided when relevant.',
  },
  {
    q: 'Can I edit my citizen profile after saving it?',
    a: 'Yes. From your Citizen Dashboard or My Profile page, click Edit Profile at any time to update any step and save your changes directly to MongoDB.',
  },
  {
    q: 'Where are government scheme recommendations?',
    a: 'Personalized AI scheme recommendations and eligibility matching belong to Module 2, which will connect directly to the citizen profile you build here.',
  },
];

const HelpPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="help-page">
      <div className="container help-container">
        <div className="help-header">
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="back-link">
            <ArrowLeft size={16} /> {isAuthenticated ? 'Back to Dashboard' : 'Back to Home'}
          </Link>
          <div className="help-title-row">
            <HelpCircle size={26} className="help-icon" />
            <div>
              <h1>Help Center &amp; FAQs</h1>
              <p>Guidance on using your SchemeSaathi Citizen Account and Profile Portal.</p>
            </div>
          </div>
        </div>

        <section id="faqs" className="help-section">
          <h2 className="help-section-heading">
            <BookOpen size={18} />
            <span>Frequently Asked Questions</span>
          </h2>
          <div className="faq-list">
            {FAQS.map((item) => (
              <article key={item.q} className="card faq-card">
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="contact" className="card help-contact-card">
          <div className="help-contact-info">
            <ShieldCheck size={22} className="help-icon" />
            <div>
              <h2>Need Account or Profile Assistance?</h2>
              <p>
                Review your profile completion status from the Citizen Dashboard or update your
                registered contact details in Account Settings.
              </p>
            </div>
          </div>
          <div className="help-contact-actions">
            <span className="support-email-pill">
              <Mail size={15} />
              <span>support@schemesaathi.in</span>
            </span>
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="btn btn-primary btn-sm"
            >
              {isAuthenticated ? 'Go to Dashboard' : 'Create Citizen Account'}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
};

export default HelpPage;

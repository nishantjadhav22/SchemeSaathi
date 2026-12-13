import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import './ProfileProgress.css';

const ProfileProgress = ({
  percentage = 0,
  completed = false,
  missingFields = [],
  showActionLinks = true,
}) => {
  return (
    <div className="card profile-progress-card">
      <div className="progress-header">
        <div>
          <h3 className="progress-title">Profile Completion</h3>
          <p className="progress-subtitle">
            {completed
              ? 'All required citizen details are complete.'
              : `${missingFields.length} required ${
                  missingFields.length === 1 ? 'field' : 'fields'
                } remaining`}
          </p>
        </div>
        <span className={`progress-badge ${completed ? 'badge-complete' : 'badge-incomplete'}`}>
          {completed ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{percentage}% Complete</span>
        </span>
      </div>

      <div
        className="progress-track"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Profile completion percentage"
      >
        <div
          className={`progress-fill ${completed ? 'progress-fill-complete' : ''}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {!completed && missingFields.length > 0 && (
        <div className="missing-fields-box">
          <p className="missing-fields-heading">Missing Required Fields:</p>
          <ul className="missing-fields-list">
            {missingFields.map((item) => (
              <li key={item.field} className="missing-field-item">
                <span>
                  {item.label} <span className="missing-step-tag">(Step {item.step})</span>
                </span>
                {showActionLinks && (
                  <Link to={`/profile/edit?step=${item.step}`} className="missing-fix-link">
                    <span>Complete</span>
                    <ArrowRight size={13} />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ProfileProgress;

import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Edit3,
  Settings,
  LogOut,
  UserCheck,
  AlertCircle,
  FilePlus2,
  RefreshCw,
  CheckCircle2,
  Clock,
  Layers,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { fetchProfile } from '../../services/profileService';
import ProfileProgress from '../../components/ProfileProgress/ProfileProgress';
import ProfileSummary from '../../components/ProfileSummary/ProfileSummary';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import { extractApiErrorMessage, formatDateForInput } from '../../utils/validation';
import './DashboardPage.css';

const DashboardPage = () => {
  const { user, logout, updateUserState } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProfile();
      setProfile(data.profile);
      updateUserState(data.profile);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Unable to load your citizen profile.'));
    } finally {
      setLoading(false);
    }
  }, [updateUserState]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleLogout = async () => {
    await logout();
    showToast('Logged out successfully.', 'info');
    navigate('/login');
  };

  if (loading && !profile) {
    return <LoadingSpinner fullPage message="Loading your Citizen Dashboard..." />;
  }

  const activeProfile = profile || user;
  const completionPct = activeProfile?.profileCompletionPercentage || 0;
  const isCompleted = Boolean(activeProfile?.profileCompleted);
  const missingFields = activeProfile?.missingProfileFields || [];
  const totalRequired = 9;
  const completedRequired = Math.max(0, totalRequired - missingFields.length);
  const hasStartedProfile = Boolean(
    activeProfile?.dateOfBirth || activeProfile?.state || activeProfile?.occupation
  );

  const createdDate = formatDateForInput(activeProfile?.createdAt) || 'Today';
  const updatedDate = formatDateForInput(activeProfile?.updatedAt) || 'Today';

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Welcome Header Card */}
        <section className="card dashboard-welcome-card">
          <div className="welcome-content">
            <span className="welcome-pill">Citizen Dashboard</span>
            <h1>Welcome, {activeProfile?.fullName || 'Citizen'}</h1>
            <p>
              Manage your verified personal, financial, education, and occupation details in one
              secure place.
            </p>
          </div>

          <div className="welcome-actions">
            <Link
              to={hasStartedProfile ? '/profile/edit' : '/profile/create'}
              className="btn btn-primary"
            >
              {hasStartedProfile ? <Edit3 size={16} /> : <FilePlus2 size={16} />}
              <span>{hasStartedProfile ? 'Edit Profile' : 'Complete Profile'}</span>
            </Link>
            <Link to="/profile" className="btn btn-outline-primary">
              <UserCheck size={16} />
              <span>View Profile</span>
            </Link>
            <Link to="/settings" className="btn btn-secondary">
              <Settings size={16} />
              <span>Account Settings</span>
            </Link>
            <button type="button" className="btn btn-danger" onClick={handleLogout}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </section>

        {error && (
          <div className="alert-banner alert-error dashboard-alert" role="alert">
            <AlertCircle size={18} />
            <div className="dashboard-error-body">
              <span>{error}</span>
              <button type="button" className="btn-link-retry" onClick={loadProfile}>
                <RefreshCw size={14} /> Retry
              </button>
            </div>
          </div>
        )}

        {/* Relevant Statistics Row */}
        <section className="dashboard-stats-grid" aria-label="Citizen Profile Statistics">
          <div className="card stat-card">
            <span className="stat-label">Profile Completion</span>
            <strong className="stat-value stat-value-blue">{completionPct}%</strong>
            <span className="stat-meta">
              {isCompleted ? 'All required fields saved' : 'Finish remaining steps'}
            </span>
          </div>

          <div className="card stat-card">
            <span className="stat-label">Completed Required Fields</span>
            <strong className="stat-value">
              {completedRequired} / {totalRequired}
            </strong>
            <span className="stat-meta">Core eligibility attributes</span>
          </div>

          <div className="card stat-card">
            <span className="stat-label">Missing Fields</span>
            <strong className="stat-value">{missingFields.length}</strong>
            <span className="stat-meta">
              {missingFields.length === 0 ? 'Nothing pending' : 'Action needed to reach 100%'}
            </span>
          </div>

          <div className="card stat-card">
            <span className="stat-label">Account Security</span>
            <strong className="stat-value stat-value-success">Verified</strong>
            <span className="stat-meta">HTTP-only JWT session</span>
          </div>
        </section>

        {/* Profile Completion Progress */}
        <section className="dashboard-section">
          <ProfileProgress
            percentage={completionPct}
            completed={isCompleted}
            missingFields={missingFields}
          />
        </section>

        {/* Activity Timeline & Upcoming Scheme Discovery */}
        <section className="dashboard-two-col">
          <div className="card dashboard-panel">
            <div className="panel-header">
              <Activity size={18} />
              <h2>Recent Account Activity</h2>
            </div>
            <ul className="activity-list">
              <li className="activity-item">
                <span className="activity-dot activity-dot-success">
                  <CheckCircle2 size={15} />
                </span>
                <div>
                  <strong>Citizen Account Registered</strong>
                  <span>Created on {createdDate} with encrypted credentials</span>
                </div>
              </li>
              <li className="activity-item">
                <span className="activity-dot activity-dot-blue">
                  <Clock size={15} />
                </span>
                <div>
                  <strong>Profile Record Updated</strong>
                  <span>
                    {hasStartedProfile
                      ? `Last saved on ${updatedDate}`
                      : 'Profile setup not started yet'}
                  </span>
                </div>
              </li>
              <li className="activity-item">
                <span className="activity-dot activity-dot-neutral">
                  <ShieldCheck size={15} />
                </span>
                <div>
                  <strong>Eligibility Readiness</strong>
                  <span>
                    {isCompleted
                      ? 'Your citizen profile is 100% ready for Module 2.'
                      : `${missingFields.length} required field(s) left to complete.`}
                  </span>
                </div>
              </li>
            </ul>
          </div>

          <div className="card dashboard-panel">
            <div className="panel-header">
              <Layers size={18} />
              <h2>Scheme Recommendations</h2>
              <span className="module-tag">Module 2</span>
            </div>
            <div className="upcoming-empty-state">
              <p>
                Personalized AI scheme recommendations and eligibility matching are scheduled for{' '}
                <strong>Module 2</strong>.
              </p>
              <p className="upcoming-subtext">
                Once your Module 1 profile is complete, it will automatically power scheme
                discovery without re-entering your information.
              </p>
              <Link
                to={hasStartedProfile ? '/profile/edit' : '/profile/create'}
                className="btn btn-outline-primary btn-sm"
              >
                {hasStartedProfile ? 'Review & Update Profile' : 'Setup Citizen Profile'}
              </Link>
            </div>
          </div>
        </section>

        {/* Profile Summary */}
        <section className="dashboard-section">
          <div className="section-heading-row">
            <h2>Profile Information Summary</h2>
            <Link
              to={hasStartedProfile ? '/profile/edit' : '/profile/create'}
              className="btn btn-outline-primary btn-sm"
            >
              <Edit3 size={15} />
              <span>{hasStartedProfile ? 'Update Details' : 'Start Profile Form'}</span>
            </Link>
          </div>

          {!hasStartedProfile ? (
            <div className="card empty-profile-card">
              <FilePlus2 size={36} className="empty-profile-icon" />
              <h3>Your Citizen Profile is Not Set Up Yet</h3>
              <p>
                Complete our guided 5-step profile form to record your personal, financial,
                education, and occupation information.
              </p>
              <Link to="/profile/create" className="btn btn-primary">
                Start 5-Step Profile Setup
              </Link>
            </div>
          ) : (
            <ProfileSummary profile={activeProfile} />
          )}
        </section>
      </div>
    </div>
  );
};

export default DashboardPage;

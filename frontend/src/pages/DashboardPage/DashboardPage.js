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
  Info,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { fetchProfile } from '../../services/profileService';
import ProfileProgress from '../../components/ProfileProgress/ProfileProgress';
import ProfileSummary from '../../components/ProfileSummary/ProfileSummary';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import { extractApiErrorMessage } from '../../utils/validation';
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
  const hasStartedProfile = Boolean(
    activeProfile?.dateOfBirth || activeProfile?.state || activeProfile?.occupation
  );

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="card dashboard-welcome-card">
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
              {hasStartedProfile ? <Edit3 size={17} /> : <FilePlus2 size={17} />}
              <span>{hasStartedProfile ? 'Edit Profile' : 'Complete Profile'}</span>
            </Link>
            <Link to="/profile" className="btn btn-outline-primary">
              <UserCheck size={17} />
              <span>View Profile</span>
            </Link>
            <Link to="/settings" className="btn btn-secondary">
              <Settings size={17} />
              <span>Account Settings</span>
            </Link>
            <button type="button" className="btn btn-danger" onClick={handleLogout}>
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </div>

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

        <div className="dashboard-section">
          <ProfileProgress
            percentage={activeProfile?.profileCompletionPercentage || 0}
            completed={Boolean(activeProfile?.profileCompleted)}
            missingFields={activeProfile?.missingProfileFields || []}
          />
        </div>

        <div className="alert-banner alert-info dashboard-module-note">
          <Info size={18} />
          <span>
            <strong>Module 1 Status:</strong> Keep your citizen profile complete and up to date.
            Personalized government scheme matching will connect to this profile in Module 2.
          </span>
        </div>

        <div className="dashboard-section">
          <div className="section-heading-row">
            <h2>Profile Information Summary</h2>
            <Link to={hasStartedProfile ? '/profile/edit' : '/profile/create'} className="btn btn-outline-primary btn-sm">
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
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;

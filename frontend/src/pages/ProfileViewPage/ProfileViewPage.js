import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, ArrowLeft, AlertCircle, RefreshCw } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import { fetchProfile } from '../../services/profileService';
import ProfileProgress from '../../components/ProfileProgress/ProfileProgress';
import ProfileSummary from '../../components/ProfileSummary/ProfileSummary';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import { extractApiErrorMessage } from '../../utils/validation';
import './ProfileViewPage.css';

const ProfileViewPage = () => {
  const { user, updateUserState } = useAuth();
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
      setError(extractApiErrorMessage(err, 'Unable to load citizen profile.'));
    } finally {
      setLoading(false);
    }
  }, [updateUserState]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  if (loading && !profile) {
    return <LoadingSpinner fullPage message="Loading your citizen profile..." />;
  }

  const activeProfile = profile || user;

  return (
    <div className="profile-view-page">
      <div className="container">
        <div className="profile-view-header">
          <div>
            <Link to="/dashboard" className="back-link">
              <ArrowLeft size={16} /> Back to Dashboard
            </Link>
            <h1>Citizen Profile</h1>
            <p>Review your saved demographic, financial, education, and occupation details.</p>
          </div>
          <Link to="/profile/edit" className="btn btn-primary">
            <Edit3 size={17} />
            <span>Edit Profile</span>
          </Link>
        </div>

        {error && (
          <div className="alert-banner alert-error" role="alert">
            <AlertCircle size={18} />
            <div className="profile-error-row">
              <span>{error}</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={loadProfile}>
                <RefreshCw size={14} /> Retry
              </button>
            </div>
          </div>
        )}

        <div className="profile-view-progress">
          <ProfileProgress
            percentage={activeProfile?.profileCompletionPercentage || 0}
            completed={Boolean(activeProfile?.profileCompleted)}
            missingFields={activeProfile?.missingProfileFields || []}
          />
        </div>

        <ProfileSummary profile={activeProfile} />
      </div>
    </div>
  );
};

export default ProfileViewPage;

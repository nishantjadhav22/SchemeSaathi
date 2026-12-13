import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Settings,
  ShieldCheck,
  LogOut,
  Eye,
  EyeOff,
  AlertCircle,
  Save,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import {
  MOBILE_REGEX,
  STRONG_PASSWORD_REGEX,
  formatDateForInput,
  extractApiErrorMessage,
} from '../../utils/validation';
import './AccountSettingsPage.css';

const AccountSettingsPage = () => {
  const { user, updateAccount, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    mobileNumber: user?.mobileNumber || '',
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      nextErrors.fullName = 'Full name must be at least 2 characters';
    }
    if (formData.mobileNumber.trim() && !MOBILE_REGEX.test(formData.mobileNumber.trim())) {
      nextErrors.mobileNumber = 'Enter a valid 10-digit Indian mobile number starting with 6-9';
    }
    if (formData.newPassword) {
      if (!formData.currentPassword) {
        nextErrors.currentPassword = 'Current password is required to change your password';
      }
      if (!STRONG_PASSWORD_REGEX.test(formData.newPassword)) {
        nextErrors.newPassword =
          'New password must be 8+ chars with uppercase, lowercase, number, and special character';
      }
      if (formData.confirmNewPassword !== formData.newPassword) {
        nextErrors.confirmNewPassword = 'New passwords do not match';
      }
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      fullName: formData.fullName.trim(),
      mobileNumber: formData.mobileNumber.trim(),
    };

    if (formData.newPassword) {
      payload.currentPassword = formData.currentPassword;
      payload.newPassword = formData.newPassword;
      payload.confirmNewPassword = formData.confirmNewPassword;
    }

    setSubmitting(true);
    try {
      await updateAccount(payload);
      setFormData((prev) => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmNewPassword: '',
      }));
      showToast('Account settings updated successfully.', 'success');
    } catch (err) {
      const apiErrors = err?.response?.data?.errors;
      if (apiErrors && typeof apiErrors === 'object') {
        setErrors((prev) => ({ ...prev, ...apiErrors }));
      }
      setServerError(extractApiErrorMessage(err, 'Failed to update account settings.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast('Logged out successfully.', 'info');
    navigate('/login');
  };

  return (
    <div className="settings-page">
      <div className="container settings-container">
        <div className="settings-header">
          <Link to="/dashboard" className="back-link">
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1>Account Settings</h1>
          <p>Manage your login contact details, password, and active citizen session.</p>
        </div>

        <div className="settings-grid">
          <div className="card settings-card">
            <div className="settings-card-title">
              <Settings size={18} />
              <h2>Update Account &amp; Security</h2>
            </div>

            {serverError && (
              <div className="alert-banner alert-error" role="alert">
                <AlertCircle size={18} />
                <span>{serverError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="acc-email" className="form-label">
                  Registered Email Address
                </label>
                <input
                  id="acc-email"
                  type="email"
                  className="form-input settings-readonly-input"
                  value={user?.email || ''}
                  disabled
                  readOnly
                />
                <p className="field-hint">Email address is your unique account identifier.</p>
              </div>

              <div className="form-group">
                <label htmlFor="acc-fullName" className="form-label">
                  Full Name <span className="required-star">*</span>
                </label>
                <input
                  id="acc-fullName"
                  name="fullName"
                  type="text"
                  className={`form-input ${errors.fullName ? 'input-error' : ''}`}
                  value={formData.fullName}
                  onChange={handleChange}
                />
                {errors.fullName && <p className="field-error">{errors.fullName}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="acc-mobile" className="form-label">
                  Mobile Number <span className="optional-badge">Optional</span>
                </label>
                <input
                  id="acc-mobile"
                  name="mobileNumber"
                  type="tel"
                  maxLength={10}
                  className={`form-input ${errors.mobileNumber ? 'input-error' : ''}`}
                  value={formData.mobileNumber}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                />
                {errors.mobileNumber && <p className="field-error">{errors.mobileNumber}</p>}
              </div>

              <hr className="settings-divider" />
              <h3 className="settings-subheading">Change Password (Optional)</h3>

              <div className="form-group">
                <label htmlFor="acc-currentPassword" className="form-label">
                  Current Password
                </label>
                <div className="settings-pw-wrap">
                  <input
                    id="acc-currentPassword"
                    name="currentPassword"
                    type={showCurrentPassword ? 'text' : 'password'}
                    className={`form-input settings-pw-input ${
                      errors.currentPassword ? 'input-error' : ''
                    }`}
                    value={formData.currentPassword}
                    onChange={handleChange}
                    placeholder="Required only if changing password"
                  />
                  <button
                    type="button"
                    className="settings-pw-toggle"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    aria-label={showCurrentPassword ? 'Hide current password' : 'Show current password'}
                  >
                    {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.currentPassword && <p className="field-error">{errors.currentPassword}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="acc-newPassword" className="form-label">
                  New Password
                </label>
                <div className="settings-pw-wrap">
                  <input
                    id="acc-newPassword"
                    name="newPassword"
                    type={showNewPassword ? 'text' : 'password'}
                    className={`form-input settings-pw-input ${
                      errors.newPassword ? 'input-error' : ''
                    }`}
                    value={formData.newPassword}
                    onChange={handleChange}
                    placeholder="8+ chars, uppercase, lowercase, number, symbol"
                  />
                  <button
                    type="button"
                    className="settings-pw-toggle"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
                  >
                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.newPassword && <p className="field-error">{errors.newPassword}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="acc-confirmNewPassword" className="form-label">
                  Confirm New Password
                </label>
                <input
                  id="acc-confirmNewPassword"
                  name="confirmNewPassword"
                  type={showNewPassword ? 'text' : 'password'}
                  className={`form-input ${errors.confirmNewPassword ? 'input-error' : ''}`}
                  value={formData.confirmNewPassword}
                  onChange={handleChange}
                  placeholder="Re-enter new password"
                />
                {errors.confirmNewPassword && (
                  <p className="field-error">{errors.confirmNewPassword}</p>
                )}
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Save size={17} />
                <span>{submitting ? 'Saving Changes...' : 'Save Account Settings'}</span>
              </button>
            </form>
          </div>

          <div className="card settings-side-card">
            <div className="settings-card-title">
              <ShieldCheck size={18} />
              <h2>Session &amp; Account Info</h2>
            </div>

            <div className="session-info-list">
              <div className="session-info-item">
                <span>Account Status</span>
                <strong className="status-active">Active &amp; Verified</strong>
              </div>
              <div className="session-info-item">
                <span>Authentication</span>
                <strong>HTTP-Only JWT Cookie</strong>
              </div>
              <div className="session-info-item">
                <span>Profile Completion</span>
                <strong>{user?.profileCompletionPercentage || 0}%</strong>
              </div>
              <div className="session-info-item">
                <span>Member Since</span>
                <strong>{formatDateForInput(user?.createdAt) || 'Today'}</strong>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-danger settings-logout-btn"
              onClick={handleLogout}
            >
              <LogOut size={17} />
              <span>Sign Out of Session</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSettingsPage;

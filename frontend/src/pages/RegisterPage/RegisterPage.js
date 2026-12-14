import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UserPlus,
  Eye,
  EyeOff,
  AlertCircle,
  Check,
  X,
  ShieldCheck,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import {
  getPasswordChecks,
  validateRegistrationForm,
  extractApiErrorMessage,
} from '../../utils/validation';
import './RegisterPage.css';

const RegisterPage = () => {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    mobileNumber: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  });

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const passwordChecks = getPasswordChecks(formData.password);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    const clientErrors = validateRegistrationForm(formData);
    if (Object.keys(clientErrors).length > 0) {
      setErrors(clientErrors);
      return;
    }

    setSubmitting(true);
    try {
      await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        mobileNumber: formData.mobileNumber.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        acceptedTerms: formData.acceptedTerms,
      });

      showToast('Account created! Please complete your citizen profile.', 'success');
      navigate('/profile/create', { replace: true });
    } catch (err) {
      const apiErrors = err?.response?.data?.errors;
      if (apiErrors && typeof apiErrors === 'object') {
        setErrors((prev) => ({ ...prev, ...apiErrors }));
      }
      setServerError(extractApiErrorMessage(err, 'Registration failed. Please check your details.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="container auth-container">
        <div className="card auth-card register-card">
          <div className="auth-header">
            <div className="auth-icon-circle">
              <UserPlus size={24} />
            </div>
            <h1>Create Citizen Account</h1>
            <p>Register on SchemeSaathi to set up your beneficiary profile securely.</p>
          </div>

          {serverError && (
            <div className="alert-banner alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="fullName" className="form-label">
                Full Name <span className="required-star">*</span>
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                className={`form-input ${errors.fullName ? 'input-error' : ''}`}
                placeholder="Enter your full name"
                value={formData.fullName}
                onChange={handleChange}
                autoComplete="name"
              />
              {errors.fullName && <p className="field-error">{errors.fullName}</p>}
            </div>

            <div className="register-two-col">
              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  Email Address <span className="required-star">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={`form-input ${errors.email ? 'input-error' : ''}`}
                  placeholder="citizen@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
                {errors.email && <p className="field-error">{errors.email}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="mobileNumber" className="form-label">
                  Mobile Number <span className="optional-badge">Optional</span>
                </label>
                <input
                  id="mobileNumber"
                  name="mobileNumber"
                  type="tel"
                  maxLength={10}
                  className={`form-input ${errors.mobileNumber ? 'input-error' : ''}`}
                  placeholder="10-digit mobile number"
                  value={formData.mobileNumber}
                  onChange={handleChange}
                  autoComplete="tel"
                />
                {errors.mobileNumber && <p className="field-error">{errors.mobileNumber}</p>}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password" className="form-label">
                Password <span className="required-star">*</span>
              </label>
              <div className="password-input-wrap">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`form-input password-input ${errors.password ? 'input-error' : ''}`}
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="field-error">{errors.password}</p>}

              <div className="password-rules">
                <span className={passwordChecks.minLength ? 'rule-ok' : 'rule-pending'}>
                  {passwordChecks.minLength ? <Check size={13} /> : <X size={13} />} 8+ chars
                </span>
                <span className={passwordChecks.hasUpper ? 'rule-ok' : 'rule-pending'}>
                  {passwordChecks.hasUpper ? <Check size={13} /> : <X size={13} />} Uppercase
                </span>
                <span className={passwordChecks.hasLower ? 'rule-ok' : 'rule-pending'}>
                  {passwordChecks.hasLower ? <Check size={13} /> : <X size={13} />} Lowercase
                </span>
                <span className={passwordChecks.hasNumber ? 'rule-ok' : 'rule-pending'}>
                  {passwordChecks.hasNumber ? <Check size={13} /> : <X size={13} />} Number
                </span>
                <span className={passwordChecks.hasSpecial ? 'rule-ok' : 'rule-pending'}>
                  {passwordChecks.hasSpecial ? <Check size={13} /> : <X size={13} />} Special char
                </span>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword" className="form-label">
                Confirm Password <span className="required-star">*</span>
              </label>
              <div className="password-input-wrap">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  className={`form-input password-input ${
                    errors.confirmPassword ? 'input-error' : ''
                  }`}
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="field-error">{errors.confirmPassword}</p>}
            </div>

            <div className="form-group terms-group">
              <label className="checkbox-label">
                <input
                  id="acceptedTerms"
                  name="acceptedTerms"
                  type="checkbox"
                  checked={formData.acceptedTerms}
                  onChange={handleChange}
                />
                <span>
                  I accept the <Link to="/terms">Terms of Service</Link> and{' '}
                  <Link to="/privacy-policy">Privacy Policy</Link> of SchemeSaathi.{' '}
                  <span className="required-star">*</span>
                </span>
              </label>
              {errors.acceptedTerms && <p className="field-error">{errors.acceptedTerms}</p>}
            </div>

            <button
              type="submit"
              className="btn btn-primary auth-submit-btn"
              disabled={submitting}
            >
              {submitting ? 'Creating Account...' : 'Create Citizen Account'}
            </button>
          </form>

          <div className="auth-privacy-note">
            <ShieldCheck size={15} />
            <span>Your password is encrypted before storage and never shared.</span>
          </div>

          <p className="auth-footer-text">
            Already registered? <Link to="/login">Login to your account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;

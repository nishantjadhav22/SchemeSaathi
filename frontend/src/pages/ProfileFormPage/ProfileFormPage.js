import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Save,
  CheckCircle2,
  AlertCircle,
  Calendar,
} from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { createProfile, fetchProfile, updateProfile } from '../../services/profileService';
import LoadingSpinner from '../../components/LoadingSpinner/LoadingSpinner';
import {
  INDIAN_STATES,
  GENDER_OPTIONS,
  INCOME_CATEGORIES,
  EDUCATION_QUALIFICATIONS,
  EDUCATION_STATUSES,
  OCCUPATION_OPTIONS,
  SOCIAL_CATEGORIES,
  MARITAL_STATUS_OPTIONS,
  PROFILE_STEPS,
} from '../../utils/constants';
import {
  calculateAgeFromDob,
  deriveIncomeCategoryClient,
  formatDateForInput,
  validateProfileStep,
  extractApiErrorMessage,
} from '../../utils/validation';
import './ProfileFormPage.css';

const buildInitialFormState = (profile) => ({
  fullName: profile?.fullName || '',
  dateOfBirth: formatDateForInput(profile?.dateOfBirth),
  gender: profile?.gender || '',
  state: profile?.state || '',
  district: profile?.district || '',
  annualFamilyIncome:
    profile?.annualFamilyIncome !== null && profile?.annualFamilyIncome !== undefined
      ? String(profile.annualFamilyIncome)
      : '',
  incomeCategory: profile?.incomeCategory || '',
  education: profile?.education || '',
  educationStatus: profile?.educationStatus || '',
  course: profile?.course || '',
  institutionName: profile?.institutionName || '',
  occupation: profile?.occupation || '',
  category: profile?.category || '',
  disabilityDetails: {
    hasDisability: Boolean(profile?.disabilityDetails?.hasDisability),
    type: profile?.disabilityDetails?.type || '',
    percentage:
      profile?.disabilityDetails?.percentage !== null &&
      profile?.disabilityDetails?.percentage !== undefined
        ? String(profile.disabilityDetails.percentage)
        : '',
  },
  familyDetails: {
    maritalStatus: profile?.familyDetails?.maritalStatus || '',
    familySize:
      profile?.familyDetails?.familySize !== null &&
      profile?.familyDetails?.familySize !== undefined
        ? String(profile.familyDetails.familySize)
        : '',
    dependents:
      profile?.familyDetails?.dependents !== null &&
      profile?.familyDetails?.dependents !== undefined
        ? String(profile.familyDetails.dependents)
        : '',
  },
});

const ProfileFormPage = ({ mode = 'create' }) => {
  const { user, updateUserState } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialStepParam = Number(searchParams.get('step'));
  const startingStep =
    initialStepParam >= 1 && initialStepParam <= 5 ? initialStepParam : 1;

  const [currentStep, setCurrentStep] = useState(startingStep);
  const [formData, setFormData] = useState(() => buildInitialFormState(user));
  const [incomeCategoryOverridden, setIncomeCategoryOverridden] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [existingProfileCompleted, setExistingProfileCompleted] = useState(
    Boolean(user?.profileCompleted)
  );

  useEffect(() => {
    let active = true;
    const loadExisting = async () => {
      try {
        const data = await fetchProfile();
        if (!active) return;
        const p = data.profile;
        setFormData(buildInitialFormState(p));
        setExistingProfileCompleted(Boolean(p?.profileCompleted));
        updateUserState(p);
      } catch (err) {
        if (!active) return;
        setServerError(extractApiErrorMessage(err, 'Failed to load profile data.'));
      } finally {
        if (active) setLoadingProfile(false);
      }
    };
    loadExisting();
    return () => {
      active = false;
    };
  }, [updateUserState]);

  const computedAge = calculateAgeFromDob(formData.dateOfBirth);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'annualFamilyIncome' && !incomeCategoryOverridden) {
        next.incomeCategory = deriveIncomeCategoryClient(value);
      }
      return next;
    });
    if (name === 'incomeCategory') {
      setIncomeCategoryOverridden(Boolean(value));
    }
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleDisabilityChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      disabilityDetails: {
        ...prev.disabilityDetails,
        [field]: value,
        ...(field === 'hasDisability' && !value ? { type: '', percentage: '' } : {}),
      },
    }));
    if (errors.disabilityPercentage) {
      setErrors((prev) => ({ ...prev, disabilityPercentage: '' }));
    }
  };

  const handleFamilyChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      familyDetails: {
        ...prev.familyDetails,
        [field]: value,
      },
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleNextStep = () => {
    const stepErrors = validateProfileStep(currentStep, formData);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setCurrentStep((prev) => Math.min(prev + 1, 5));
  };

  const handlePrevStep = () => {
    setErrors({});
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleStepClick = (targetStep) => {
    if (targetStep === currentStep) return;
    if (targetStep < currentStep) {
      setErrors({});
      setCurrentStep(targetStep);
      return;
    }
    // Validate steps up to target
    for (let s = currentStep; s < targetStep; s += 1) {
      const stepErrors = validateProfileStep(s, formData);
      if (Object.keys(stepErrors).length > 0) {
        setCurrentStep(s);
        setErrors(stepErrors);
        return;
      }
    }
    setErrors({});
    setCurrentStep(targetStep);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    // Validate all steps before submitting
    for (let s = 1; s <= 5; s += 1) {
      const stepErrors = validateProfileStep(s, formData);
      if (Object.keys(stepErrors).length > 0) {
        setCurrentStep(s);
        setErrors(stepErrors);
        return;
      }
    }

    const payload = {
      fullName: formData.fullName.trim(),
      dateOfBirth: formData.dateOfBirth,
      gender: formData.gender,
      state: formData.state,
      district: formData.district.trim(),
      annualFamilyIncome: Number(formData.annualFamilyIncome),
      incomeCategory:
        formData.incomeCategory || deriveIncomeCategoryClient(formData.annualFamilyIncome),
      education: formData.education,
      educationStatus: formData.educationStatus,
      course: formData.course.trim(),
      institutionName: formData.institutionName.trim(),
      occupation: formData.occupation,
      category: formData.category,
      disabilityDetails: {
        hasDisability: Boolean(formData.disabilityDetails.hasDisability),
        type: formData.disabilityDetails.hasDisability
          ? formData.disabilityDetails.type.trim()
          : '',
        percentage:
          formData.disabilityDetails.hasDisability &&
          formData.disabilityDetails.percentage !== ''
            ? Number(formData.disabilityDetails.percentage)
            : null,
      },
      familyDetails: {
        maritalStatus: formData.familyDetails.maritalStatus,
        familySize:
          formData.familyDetails.familySize !== ''
            ? Number(formData.familyDetails.familySize)
            : null,
        dependents:
          formData.familyDetails.dependents !== ''
            ? Number(formData.familyDetails.dependents)
            : null,
      },
    };

    setSubmitting(true);
    try {
      const isEdit = mode === 'edit' || existingProfileCompleted;
      const data = isEdit ? await updateProfile(payload) : await createProfile(payload);
      updateUserState(data.profile);
      showToast('Citizen profile saved to your account.', 'success');
      navigate('/dashboard');
    } catch (err) {
      const apiErrors = err?.response?.data?.errors;
      if (apiErrors && typeof apiErrors === 'object') {
        setErrors(apiErrors);
      }
      setServerError(extractApiErrorMessage(err, 'Failed to save your citizen profile.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingProfile) {
    return <LoadingSpinner fullPage message="Loading citizen profile form..." />;
  }

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <div className="profile-form-page">
      <div className="container profile-form-container">
        <div className="profile-form-header">
          <h1>{mode === 'edit' || existingProfileCompleted ? 'Update Citizen Profile' : 'Create Citizen Profile'}</h1>
          <p>
            Complete all 5 steps accurately. Optional fields are clearly marked and never required.
          </p>
        </div>

        {/* Multi-Step Progress Indicator */}
        <div className="card stepper-card" role="navigation" aria-label="Profile form steps">
          <div className="stepper-list">
            {PROFILE_STEPS.map((step) => {
              const isActive = step.number === currentStep;
              const isCompleted = step.number < currentStep;
              return (
                <button
                  key={step.number}
                  type="button"
                  className={`stepper-item ${isActive ? 'stepper-active' : ''} ${
                    isCompleted ? 'stepper-done' : ''
                  }`}
                  onClick={() => handleStepClick(step.number)}
                >
                  <span className="stepper-circle">
                    {isCompleted ? <CheckCircle2 size={16} /> : step.number}
                  </span>
                  <span className="stepper-label">{step.title}</span>
                </button>
              );
            })}
          </div>
          <div className="stepper-progress-bar">
            <div
              className="stepper-progress-fill"
              style={{ width: `${(currentStep / 5) * 100}%` }}
            />
          </div>
        </div>

        <div className="card profile-form-card">
          {serverError && (
            <div className="alert-banner alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{serverError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Step 1: Personal Information */}
            {currentStep === 1 && (
              <div className="form-step-body">
                <div className="step-title-row">
                  <h2>Step 1: Personal Information</h2>
                  <span>Required for identity and state-level scheme eligibility</span>
                </div>

                <div className="form-group">
                  <label htmlFor="pf-fullName" className="form-label">
                    Full Name <span className="required-star">*</span>
                  </label>
                  <input
                    id="pf-fullName"
                    name="fullName"
                    type="text"
                    className={`form-input ${errors.fullName ? 'input-error' : ''}`}
                    value={formData.fullName}
                    onChange={handleFieldChange}
                    placeholder="Enter your full legal name"
                  />
                  {errors.fullName && <p className="field-error">{errors.fullName}</p>}
                </div>

                <div className="form-row-two">
                  <div className="form-group">
                    <label htmlFor="pf-dob" className="form-label">
                      Date of Birth <span className="required-star">*</span>
                    </label>
                    <input
                      id="pf-dob"
                      name="dateOfBirth"
                      type="date"
                      max={todayIso}
                      className={`form-input ${errors.dateOfBirth ? 'input-error' : ''}`}
                      value={formData.dateOfBirth}
                      onChange={handleFieldChange}
                    />
                    {errors.dateOfBirth && <p className="field-error">{errors.dateOfBirth}</p>}
                  </div>

                  <div className="form-group">
                    <span className="form-label">Calculated Age</span>
                    <div className="age-display-box" aria-live="polite">
                      <Calendar size={16} />
                      <span>
                        {computedAge !== null ? `${computedAge} years` : 'Select Date of Birth'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="pf-gender" className="form-label">
                    Gender <span className="optional-badge">Optional</span>
                  </label>
                  <select
                    id="pf-gender"
                    name="gender"
                    className="form-select"
                    value={formData.gender}
                    onChange={handleFieldChange}
                  >
                    <option value="">Select gender (optional)</option>
                    {GENDER_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-row-two">
                  <div className="form-group">
                    <label htmlFor="pf-state" className="form-label">
                      State / Union Territory <span className="required-star">*</span>
                    </label>
                    <select
                      id="pf-state"
                      name="state"
                      className={`form-select ${errors.state ? 'input-error' : ''}`}
                      value={formData.state}
                      onChange={handleFieldChange}
                    >
                      <option value="">Select State / UT</option>
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    {errors.state && <p className="field-error">{errors.state}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="pf-district" className="form-label">
                      District <span className="required-star">*</span>
                    </label>
                    <input
                      id="pf-district"
                      name="district"
                      type="text"
                      className={`form-input ${errors.district ? 'input-error' : ''}`}
                      value={formData.district}
                      onChange={handleFieldChange}
                      placeholder="e.g., Pune, Lucknow, Bengaluru Urban"
                    />
                    {errors.district && <p className="field-error">{errors.district}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Financial Information */}
            {currentStep === 2 && (
              <div className="form-step-body">
                <div className="step-title-row">
                  <h2>Step 2: Financial Information</h2>
                  <span>Used to determine income-based welfare eligibility</span>
                </div>

                <div className="form-group">
                  <label htmlFor="pf-income" className="form-label">
                    Annual Family Income (INR) <span className="required-star">*</span>
                  </label>
                  <input
                    id="pf-income"
                    name="annualFamilyIncome"
                    type="number"
                    min="0"
                    step="1000"
                    className={`form-input ${errors.annualFamilyIncome ? 'input-error' : ''}`}
                    value={formData.annualFamilyIncome}
                    onChange={handleFieldChange}
                    placeholder="Enter total annual family income in Rupees (e.g., 250000)"
                  />
                  {errors.annualFamilyIncome && (
                    <p className="field-error">{errors.annualFamilyIncome}</p>
                  )}
                  <p className="field-hint">Enter 0 if your household currently has no annual income.</p>
                </div>

                <div className="form-group">
                  <label htmlFor="pf-incomeCategory" className="form-label">
                    Income Range / Category <span className="optional-badge">Optional</span>
                  </label>
                  <select
                    id="pf-incomeCategory"
                    name="incomeCategory"
                    className="form-select"
                    value={formData.incomeCategory}
                    onChange={handleFieldChange}
                  >
                    <option value="">Auto-derived from annual income</option>
                    {INCOME_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Step 3: Education Information */}
            {currentStep === 3 && (
              <div className="form-step-body">
                <div className="step-title-row">
                  <h2>Step 3: Education Information</h2>
                  <span>Helps identify scholarships and skill-development support</span>
                </div>

                <div className="form-row-two">
                  <div className="form-group">
                    <label htmlFor="pf-education" className="form-label">
                      Education Qualification <span className="required-star">*</span>
                    </label>
                    <select
                      id="pf-education"
                      name="education"
                      className={`form-select ${errors.education ? 'input-error' : ''}`}
                      value={formData.education}
                      onChange={handleFieldChange}
                    >
                      <option value="">Select qualification</option>
                      {EDUCATION_QUALIFICATIONS.map((qual) => (
                        <option key={qual} value={qual}>
                          {qual}
                        </option>
                      ))}
                    </select>
                    {errors.education && <p className="field-error">{errors.education}</p>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="pf-educationStatus" className="form-label">
                      Current Education Status <span className="required-star">*</span>
                    </label>
                    <select
                      id="pf-educationStatus"
                      name="educationStatus"
                      className={`form-select ${errors.educationStatus ? 'input-error' : ''}`}
                      value={formData.educationStatus}
                      onChange={handleFieldChange}
                    >
                      <option value="">Select status</option>
                      {EDUCATION_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    {errors.educationStatus && (
                      <p className="field-error">{errors.educationStatus}</p>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="pf-course" className="form-label">
                    Course / Stream <span className="required-star">*</span>
                  </label>
                  <input
                    id="pf-course"
                    name="course"
                    type="text"
                    className={`form-input ${errors.course ? 'input-error' : ''}`}
                    value={formData.course}
                    onChange={handleFieldChange}
                    placeholder="e.g., B.Tech Computer Science, Commerce, Agriculture, or General"
                  />
                  {errors.course && <p className="field-error">{errors.course}</p>}
                </div>

                <div className="form-group">
                  <label htmlFor="pf-institution" className="form-label">
                    Institution Name <span className="optional-badge">Optional</span>
                  </label>
                  <input
                    id="pf-institution"
                    name="institutionName"
                    type="text"
                    className="form-input"
                    value={formData.institutionName}
                    onChange={handleFieldChange}
                    placeholder="School, college, or university name (optional)"
                  />
                </div>
              </div>
            )}

            {/* Step 4: Occupation Information */}
            {currentStep === 4 && (
              <div className="form-step-body">
                <div className="step-title-row">
                  <h2>Step 4: Occupation Information</h2>
                  <span>Select your primary current occupation</span>
                </div>

                <div className="form-group">
                  <span className="form-label">
                    Occupation <span className="required-star">*</span>
                  </span>
                  <div className="occupation-grid">
                    {OCCUPATION_OPTIONS.map((occ) => (
                      <label
                        key={occ}
                        className={`occupation-card ${
                          formData.occupation === occ ? 'occupation-selected' : ''
                        }`}
                      >
                        <input
                          type="radio"
                          name="occupation"
                          value={occ}
                          checked={formData.occupation === occ}
                          onChange={handleFieldChange}
                        />
                        <span>{occ}</span>
                      </label>
                    ))}
                  </div>
                  {errors.occupation && <p className="field-error">{errors.occupation}</p>}
                </div>
              </div>
            )}

            {/* Step 5: Additional Information */}
            {currentStep === 5 && (
              <div className="form-step-body">
                <div className="step-title-row">
                  <h2>Step 5: Additional Information</h2>
                  <span>All fields in this step are optional. Share only what is relevant.</span>
                </div>

                <div className="form-group">
                  <label htmlFor="pf-category" className="form-label">
                    Social Category <span className="optional-badge">Optional</span>
                  </label>
                  <select
                    id="pf-category"
                    name="category"
                    className="form-select"
                    value={formData.category}
                    onChange={handleFieldChange}
                  >
                    <option value="">Prefer not to specify</option>
                    {SOCIAL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="optional-subsection">
                  <label className="checkbox-toggle-row">
                    <input
                      type="checkbox"
                      checked={formData.disabilityDetails.hasDisability}
                      onChange={(e) => handleDisabilityChange('hasDisability', e.target.checked)}
                    />
                    <span>
                      Person with Disability (PwD) information{' '}
                      <span className="optional-badge">Optional</span>
                    </span>
                  </label>

                  {formData.disabilityDetails.hasDisability && (
                    <div className="form-row-two subsection-fields">
                      <div className="form-group">
                        <label htmlFor="pf-disabilityType" className="form-label">
                          Disability Type <span className="optional-badge">Optional</span>
                        </label>
                        <input
                          id="pf-disabilityType"
                          type="text"
                          className="form-input"
                          value={formData.disabilityDetails.type}
                          onChange={(e) => handleDisabilityChange('type', e.target.value)}
                          placeholder="e.g., Visual, Locomotor, Hearing"
                        />
                      </div>

                      <div className="form-group">
                        <label htmlFor="pf-disabilityPct" className="form-label">
                          Disability Percentage (%) <span className="optional-badge">Optional</span>
                        </label>
                        <input
                          id="pf-disabilityPct"
                          type="number"
                          min="0"
                          max="100"
                          className={`form-input ${
                            errors.disabilityPercentage ? 'input-error' : ''
                          }`}
                          value={formData.disabilityDetails.percentage}
                          onChange={(e) => handleDisabilityChange('percentage', e.target.value)}
                          placeholder="0 - 100"
                        />
                        {errors.disabilityPercentage && (
                          <p className="field-error">{errors.disabilityPercentage}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="optional-subsection">
                  <h3 className="subsection-heading">
                    Family-Related Information <span className="optional-badge">Optional</span>
                  </h3>
                  <div className="form-row-three">
                    <div className="form-group">
                      <label htmlFor="pf-maritalStatus" className="form-label">
                        Marital Status
                      </label>
                      <select
                        id="pf-maritalStatus"
                        className="form-select"
                        value={formData.familyDetails.maritalStatus}
                        onChange={(e) => handleFamilyChange('maritalStatus', e.target.value)}
                      >
                        <option value="">Select (optional)</option>
                        {MARITAL_STATUS_OPTIONS.map((ms) => (
                          <option key={ms} value={ms}>
                            {ms}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="form-group">
                      <label htmlFor="pf-familySize" className="form-label">
                        Family Members
                      </label>
                      <input
                        id="pf-familySize"
                        type="number"
                        min="1"
                        max="30"
                        className={`form-input ${errors.familySize ? 'input-error' : ''}`}
                        value={formData.familyDetails.familySize}
                        onChange={(e) => handleFamilyChange('familySize', e.target.value)}
                        placeholder="e.g., 4"
                      />
                      {errors.familySize && <p className="field-error">{errors.familySize}</p>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="pf-dependents" className="form-label">
                        Dependents
                      </label>
                      <input
                        id="pf-dependents"
                        type="number"
                        min="0"
                        max="25"
                        className={`form-input ${errors.dependents ? 'input-error' : ''}`}
                        value={formData.familyDetails.dependents}
                        onChange={(e) => handleFamilyChange('dependents', e.target.value)}
                        placeholder="e.g., 2"
                      />
                      {errors.dependents && <p className="field-error">{errors.dependents}</p>}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="form-nav-footer">
              <div>
                {currentStep > 1 && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handlePrevStep}
                    disabled={submitting}
                  >
                    <ChevronLeft size={17} />
                    <span>Previous</span>
                  </button>
                )}
              </div>

              <div className="form-nav-right">
                {currentStep < 5 ? (
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleNextStep}
                  >
                    <span>Next Step</span>
                    <ChevronRight size={17} />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    <Save size={17} />
                    <span>{submitting ? 'Saving Profile...' : 'Save Citizen Profile'}</span>
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfileFormPage;

export const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
export const MOBILE_REGEX = /^[6-9]\d{9}$/;
export const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

export const getPasswordChecks = (password = '') => ({
  minLength: password.length >= 8,
  hasUpper: /[A-Z]/.test(password),
  hasLower: /[a-z]/.test(password),
  hasNumber: /\d/.test(password),
  hasSpecial: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
});

export const calculateAgeFromDob = (dobString) => {
  if (!dobString) return null;
  const dob = new Date(dobString);
  if (Number.isNaN(dob.getTime())) return null;

  const today = new Date();
  if (dob > today) return null;

  let age = today.getUTCFullYear() - dob.getUTCFullYear();
  const monthDiff = today.getUTCMonth() - dob.getUTCMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getUTCDate() < dob.getUTCDate())) {
    age -= 1;
  }

  if (age < 0 || age > 120) return null;
  return age;
};

export const deriveIncomeCategoryClient = (annualIncome) => {
  if (annualIncome === '' || annualIncome === null || annualIncome === undefined) return '';
  const income = Number(annualIncome);
  if (Number.isNaN(income) || income < 0) return '';
  if (income <= 100000) return 'Below Rs. 1 Lakh (BPL / Antyodaya)';
  if (income <= 250000) return 'Rs. 1 Lakh - 2.5 Lakh (Low Income)';
  if (income <= 500000) return 'Rs. 2.5 Lakh - 5 Lakh (Lower Middle)';
  if (income <= 800000) return 'Rs. 5 Lakh - 8 Lakh (EWS / Middle)';
  return 'Above Rs. 8 Lakh (General)';
};

export const formatDateForInput = (dateVal) => {
  if (!dateVal) return '';
  const date = new Date(dateVal);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
};

export const formatCurrencyINR = (amount) => {
  if (amount === null || amount === undefined || amount === '') return 'Not specified';
  const num = Number(amount);
  if (Number.isNaN(num)) return 'Not specified';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
};

export const validateRegistrationForm = (values) => {
  const errors = {};

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required';
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters';
  }

  if (!values.email.trim()) {
    errors.email = 'Email address is required';
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address';
  }

  if (values.mobileNumber.trim() && !MOBILE_REGEX.test(values.mobileNumber.trim())) {
    errors.mobileNumber = 'Enter a valid 10-digit Indian mobile number (starting with 6-9)';
  }

  if (!values.password) {
    errors.password = 'Password is required';
  } else if (!STRONG_PASSWORD_REGEX.test(values.password)) {
    errors.password =
      'Password must be 8+ characters with uppercase, lowercase, number, and special character';
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match';
  }

  if (!values.acceptedTerms) {
    errors.acceptedTerms = 'You must accept the Terms of Service and Privacy Policy';
  }

  return errors;
};

export const validateLoginForm = (values) => {
  const errors = {};
  if (!values.email.trim()) {
    errors.email = 'Email address is required';
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address';
  }
  if (!values.password) {
    errors.password = 'Password is required';
  }
  return errors;
};

export const validateProfileStep = (step, values) => {
  const errors = {};

  if (step === 1) {
    if (!values.fullName.trim()) {
      errors.fullName = 'Full name is required';
    } else if (values.fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters';
    }

    if (!values.dateOfBirth) {
      errors.dateOfBirth = 'Date of birth is required';
    } else if (calculateAgeFromDob(values.dateOfBirth) === null) {
      errors.dateOfBirth = 'Please enter a valid date of birth in the past';
    }

    if (!values.state) {
      errors.state = 'Please select your state or union territory';
    }

    if (!values.district.trim()) {
      errors.district = 'District is required';
    } else if (values.district.trim().length < 2) {
      errors.district = 'District must be at least 2 characters';
    }
  }

  if (step === 2) {
    if (
      values.annualFamilyIncome === '' ||
      values.annualFamilyIncome === null ||
      values.annualFamilyIncome === undefined
    ) {
      errors.annualFamilyIncome = 'Annual family income is required';
    } else {
      const incomeNum = Number(values.annualFamilyIncome);
      if (Number.isNaN(incomeNum) || incomeNum < 0) {
        errors.annualFamilyIncome = 'Annual family income must be 0 or greater';
      } else if (incomeNum > 1000000000) {
        errors.annualFamilyIncome = 'Please enter a realistic annual family income';
      }
    }
  }

  if (step === 3) {
    if (!values.education) {
      errors.education = 'Education qualification is required';
    }
    if (!values.educationStatus) {
      errors.educationStatus = 'Current education status is required';
    }
    if (!values.course.trim()) {
      errors.course = 'Course or stream is required (enter General / Not Applicable if none)';
    } else if (values.course.trim().length < 2) {
      errors.course = 'Course or stream must be at least 2 characters';
    }
  }

  if (step === 4) {
    if (!values.occupation) {
      errors.occupation = 'Please select your occupation';
    }
  }

  if (step === 5) {
    if (
      values.disabilityDetails?.hasDisability &&
      values.disabilityDetails?.percentage !== '' &&
      values.disabilityDetails?.percentage !== null &&
      values.disabilityDetails?.percentage !== undefined
    ) {
      const pct = Number(values.disabilityDetails.percentage);
      if (Number.isNaN(pct) || pct < 0 || pct > 100) {
        errors.disabilityPercentage = 'Disability percentage must be between 0 and 100';
      }
    }

    if (
      values.familyDetails?.familySize !== '' &&
      values.familyDetails?.familySize !== null &&
      values.familyDetails?.familySize !== undefined
    ) {
      const fs = Number(values.familyDetails.familySize);
      if (!Number.isInteger(fs) || fs < 1 || fs > 30) {
        errors.familySize = 'Family size must be a whole number between 1 and 30';
      }
    }

    if (
      values.familyDetails?.dependents !== '' &&
      values.familyDetails?.dependents !== null &&
      values.familyDetails?.dependents !== undefined
    ) {
      const dep = Number(values.familyDetails.dependents);
      if (!Number.isInteger(dep) || dep < 0 || dep > 25) {
        errors.dependents = 'Dependents must be a whole number between 0 and 25';
      }
    }
  }

  return errors;
};

export const extractApiErrorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  return err?.response?.data?.message || err?.message || fallback;
};

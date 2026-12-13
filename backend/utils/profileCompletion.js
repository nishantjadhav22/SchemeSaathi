const REQUIRED_PROFILE_FIELDS = [
  { field: 'fullName', label: 'Full Name', step: 1 },
  { field: 'dateOfBirth', label: 'Date of Birth', step: 1 },
  { field: 'state', label: 'State', step: 1 },
  { field: 'district', label: 'District', step: 1 },
  { field: 'annualFamilyIncome', label: 'Annual Family Income (INR)', step: 2 },
  { field: 'education', label: 'Education Qualification', step: 3 },
  { field: 'educationStatus', label: 'Current Education Status', step: 3 },
  { field: 'course', label: 'Course / Stream', step: 3 },
  { field: 'occupation', label: 'Occupation', step: 4 },
];

const isFieldFilled = (user, field) => {
  const value = user[field];
  if (field === 'annualFamilyIncome') {
    return typeof value === 'number' && !Number.isNaN(value) && value >= 0;
  }
  if (field === 'dateOfBirth') {
    return Boolean(value) && !Number.isNaN(new Date(value).getTime());
  }
  return typeof value === 'string' ? value.trim().length > 0 : Boolean(value);
};

/**
 * Computes profile completion percentage, boolean status, and list of missing required fields.
 */
const calculateProfileCompletion = (user) => {
  if (!user) {
    return {
      percentage: 0,
      completed: false,
      missingFields: REQUIRED_PROFILE_FIELDS,
    };
  }

  const missingFields = REQUIRED_PROFILE_FIELDS.filter(
    (item) => !isFieldFilled(user, item.field)
  );

  const filledCount = REQUIRED_PROFILE_FIELDS.length - missingFields.length;
  const percentage = Math.round((filledCount / REQUIRED_PROFILE_FIELDS.length) * 100);
  const completed = missingFields.length === 0;

  return {
    percentage,
    completed,
    missingFields,
  };
};

module.exports = {
  REQUIRED_PROFILE_FIELDS,
  calculateProfileCompletion,
};

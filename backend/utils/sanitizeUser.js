const { calculateProfileCompletion } = require('./profileCompletion');

/**
 * Strips sensitive fields like password and returns a clean citizen DTO.
 */
const sanitizeUser = (userDoc) => {
  if (!userDoc) return null;

  const userObj = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };
  delete userObj.password;
  delete userObj.__v;

  const completion = calculateProfileCompletion(userObj);

  return {
    id: String(userObj._id || userObj.id),
    fullName: userObj.fullName || '',
    email: userObj.email || '',
    mobileNumber: userObj.mobileNumber || '',
    acceptedTerms: Boolean(userObj.acceptedTerms),
    dateOfBirth: userObj.dateOfBirth || null,
    age: userObj.age ?? null,
    gender: userObj.gender || '',
    state: userObj.state || '',
    district: userObj.district || '',
    annualFamilyIncome:
      userObj.annualFamilyIncome !== undefined && userObj.annualFamilyIncome !== null
        ? userObj.annualFamilyIncome
        : null,
    incomeCategory: userObj.incomeCategory || '',
    education: userObj.education || '',
    educationStatus: userObj.educationStatus || '',
    course: userObj.course || '',
    institutionName: userObj.institutionName || '',
    occupation: userObj.occupation || '',
    category: userObj.category || '',
    disabilityDetails: {
      hasDisability: Boolean(userObj.disabilityDetails?.hasDisability),
      type: userObj.disabilityDetails?.type || '',
      percentage:
        userObj.disabilityDetails?.percentage !== undefined &&
        userObj.disabilityDetails?.percentage !== null
          ? userObj.disabilityDetails.percentage
          : null,
    },
    familyDetails: {
      maritalStatus: userObj.familyDetails?.maritalStatus || '',
      familySize:
        userObj.familyDetails?.familySize !== undefined &&
        userObj.familyDetails?.familySize !== null
          ? userObj.familyDetails.familySize
          : null,
      dependents:
        userObj.familyDetails?.dependents !== undefined &&
        userObj.familyDetails?.dependents !== null
          ? userObj.familyDetails.dependents
          : null,
    },
    profileCompleted: completion.completed,
    profileCompletionPercentage: completion.percentage,
    missingProfileFields: completion.missingFields,
    createdAt: userObj.createdAt,
    updatedAt: userObj.updatedAt,
  };
};

module.exports = sanitizeUser;

const { calculateAge, deriveIncomeCategory } = require('../utils/calculateAge');
const sanitizeUser = require('../utils/sanitizeUser');

const checkProfileOwnership = (req, res) => {
  const targetId = req.params?.userId || req.body?.userId || req.query?.userId || req.body?._id;
  if (targetId && String(targetId) !== String(req.userId)) {
    res.status(403).json({
      success: false,
      code: 'FORBIDDEN_PROFILE_ACCESS',
      message: 'Access denied. You can only access or modify your own citizen profile.',
    });
    return false;
  }
  return true;
};

const applyProfilePayload = (user, body) => {
  if (body.fullName !== undefined) {
    user.fullName = String(body.fullName).trim();
  }

  if (body.dateOfBirth !== undefined) {
    user.dateOfBirth = body.dateOfBirth ? new Date(body.dateOfBirth) : null;
    user.age = user.dateOfBirth ? calculateAge(user.dateOfBirth) : null;
  }

  if (body.gender !== undefined) {
    user.gender = body.gender ? String(body.gender).trim() : '';
  }

  if (body.state !== undefined) {
    user.state = String(body.state).trim();
  }

  if (body.district !== undefined) {
    user.district = String(body.district).trim();
  }

  if (body.annualFamilyIncome !== undefined) {
    const income = Number(body.annualFamilyIncome);
    user.annualFamilyIncome = income;
    user.incomeCategory =
      body.incomeCategory !== undefined && String(body.incomeCategory).trim() !== ''
        ? String(body.incomeCategory).trim()
        : deriveIncomeCategory(income) || '';
  } else if (body.incomeCategory !== undefined) {
    user.incomeCategory = String(body.incomeCategory).trim();
  }

  if (body.education !== undefined) {
    user.education = String(body.education).trim();
  }

  if (body.educationStatus !== undefined) {
    user.educationStatus = String(body.educationStatus).trim();
  }

  if (body.course !== undefined) {
    user.course = String(body.course).trim();
  }

  if (body.institutionName !== undefined) {
    user.institutionName = body.institutionName ? String(body.institutionName).trim() : '';
  }

  if (body.occupation !== undefined) {
    user.occupation = String(body.occupation).trim();
  }

  if (body.category !== undefined) {
    user.category = body.category ? String(body.category).trim() : '';
  }

  if (body.disabilityDetails !== undefined && body.disabilityDetails !== null) {
    const hasDisability = Boolean(body.disabilityDetails.hasDisability);
    user.disabilityDetails = {
      hasDisability,
      type: hasDisability && body.disabilityDetails.type ? String(body.disabilityDetails.type).trim() : '',
      percentage:
        hasDisability &&
        body.disabilityDetails.percentage !== '' &&
        body.disabilityDetails.percentage !== null &&
        body.disabilityDetails.percentage !== undefined
          ? Number(body.disabilityDetails.percentage)
          : null,
    };
  }

  if (body.familyDetails !== undefined && body.familyDetails !== null) {
    user.familyDetails = {
      maritalStatus: body.familyDetails.maritalStatus
        ? String(body.familyDetails.maritalStatus).trim()
        : '',
      familySize:
        body.familyDetails.familySize !== '' &&
        body.familyDetails.familySize !== null &&
        body.familyDetails.familySize !== undefined
          ? Number(body.familyDetails.familySize)
          : null,
      dependents:
        body.familyDetails.dependents !== '' &&
        body.familyDetails.dependents !== null &&
        body.familyDetails.dependents !== undefined
          ? Number(body.familyDetails.dependents)
          : null,
    };
  }
};

const ALLOWED_PROFILE_FIELDS = [
  'fullName',
  'dateOfBirth',
  'gender',
  'state',
  'district',
  'annualFamilyIncome',
  'incomeCategory',
  'education',
  'educationStatus',
  'course',
  'institutionName',
  'occupation',
  'category',
  'disabilityDetails',
  'familyDetails',
];

/**
 * GET /api/profile
 * Fetches the logged-in citizen's profile.
 */
const getProfile = async (req, res) => {
  if (!checkProfileOwnership(req, res)) return;

  return res.status(200).json({
    success: true,
    profile: sanitizeUser(req.user),
  });
};

/**
 * POST /api/profile
 * Creates or saves a complete citizen profile.
 */
const createProfile = async (req, res, next) => {
  try {
    if (!checkProfileOwnership(req, res)) return;

    applyProfilePayload(req.user, req.body);
    await req.user.save();

    return res.status(201).json({
      success: true,
      message: 'Citizen profile saved successfully.',
      profile: sanitizeUser(req.user),
    });
  } catch (err) {
    return next(err);
  }
};

/**
 * PUT /api/profile
 * Updates an existing citizen profile.
 */
const updateProfile = async (req, res, next) => {
  try {
    if (!checkProfileOwnership(req, res)) return;

    const hasValidField = ALLOWED_PROFILE_FIELDS.some(
      (field) => Object.prototype.hasOwnProperty.call(req.body, field)
    );

    if (!hasValidField) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one valid profile field to update.',
      });
    }

    applyProfilePayload(req.user, req.body);
    await req.user.save();

    return res.status(200).json({
      success: true,
      message: 'Citizen profile updated successfully.',
      profile: sanitizeUser(req.user),
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getProfile,
  createProfile,
  updateProfile,
};

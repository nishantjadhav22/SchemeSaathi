/**
 * Calculates age in completed years from a date of birth.
 * Returns null if the date is invalid or in the future.
 */
const calculateAge = (dateOfBirth) => {
  if (!dateOfBirth) return null;

  const dob = new Date(dateOfBirth);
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

/**
 * Derives an income category label from annual family income (INR).
 */
const deriveIncomeCategory = (annualIncome) => {
  if (annualIncome === null || annualIncome === undefined || Number.isNaN(Number(annualIncome))) {
    return null;
  }
  const income = Number(annualIncome);
  if (income <= 100000) return 'Below Rs. 1 Lakh (BPL / Antyodaya)';
  if (income <= 250000) return 'Rs. 1 Lakh - 2.5 Lakh (Low Income)';
  if (income <= 500000) return 'Rs. 2.5 Lakh - 5 Lakh (Lower Middle)';
  if (income <= 800000) return 'Rs. 5 Lakh - 8 Lakh (EWS / Middle)';
  return 'Above Rs. 8 Lakh (General)';
};

module.exports = { calculateAge, deriveIncomeCategory };

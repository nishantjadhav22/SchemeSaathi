import React from 'react';
import {
  User,
  IndianRupee,
  GraduationCap,
  Briefcase,
  FileText,
} from 'lucide-react';
import { formatCurrencyINR, formatDateForInput } from '../../utils/validation';
import './ProfileSummary.css';

const DetailRow = ({ label, value }) => (
  <div className="summary-row">
    <span className="summary-label">{label}</span>
    <span className={`summary-value ${!value ? 'summary-empty' : ''}`}>
      {value || 'Not provided'}
    </span>
  </div>
);

const ProfileSummary = ({ profile }) => {
  if (!profile) return null;

  const formattedDob = profile.dateOfBirth ? formatDateForInput(profile.dateOfBirth) : '';
  const hasDisabilityText = profile.disabilityDetails?.hasDisability
    ? `Yes${profile.disabilityDetails.type ? ` (${profile.disabilityDetails.type})` : ''}${
        profile.disabilityDetails.percentage !== null &&
        profile.disabilityDetails.percentage !== undefined
          ? ` - ${profile.disabilityDetails.percentage}%`
          : ''
      }`
    : 'No / Not applicable';

  return (
    <div className="profile-summary-grid">
      <section className="card summary-section">
        <div className="summary-section-header">
          <User size={18} className="summary-icon" />
          <h3>Personal Information</h3>
        </div>
        <div className="summary-rows">
          <DetailRow label="Full Name" value={profile.fullName} />
          <DetailRow label="Date of Birth" value={formattedDob} />
          <DetailRow
            label="Age"
            value={profile.age !== null && profile.age !== undefined ? `${profile.age} years` : ''}
          />
          <DetailRow label="Gender" value={profile.gender} />
          <DetailRow label="State" value={profile.state} />
          <DetailRow label="District" value={profile.district} />
        </div>
      </section>

      <section className="card summary-section">
        <div className="summary-section-header">
          <IndianRupee size={18} className="summary-icon" />
          <h3>Financial Information</h3>
        </div>
        <div className="summary-rows">
          <DetailRow
            label="Annual Family Income"
            value={
              profile.annualFamilyIncome !== null && profile.annualFamilyIncome !== undefined
                ? formatCurrencyINR(profile.annualFamilyIncome)
                : ''
            }
          />
          <DetailRow label="Income Category" value={profile.incomeCategory} />
        </div>
      </section>

      <section className="card summary-section">
        <div className="summary-section-header">
          <GraduationCap size={18} className="summary-icon" />
          <h3>Education Information</h3>
        </div>
        <div className="summary-rows">
          <DetailRow label="Qualification" value={profile.education} />
          <DetailRow label="Education Status" value={profile.educationStatus} />
          <DetailRow label="Course / Stream" value={profile.course} />
          <DetailRow label="Institution Name" value={profile.institutionName} />
        </div>
      </section>

      <section className="card summary-section">
        <div className="summary-section-header">
          <Briefcase size={18} className="summary-icon" />
          <h3>Occupation Information</h3>
        </div>
        <div className="summary-rows">
          <DetailRow label="Current Occupation" value={profile.occupation} />
        </div>
      </section>

      <section className="card summary-section summary-section-full">
        <div className="summary-section-header">
          <FileText size={18} className="summary-icon" />
          <h3>Additional Information (Optional)</h3>
        </div>
        <div className="summary-rows summary-rows-two-col">
          <DetailRow label="Social Category" value={profile.category} />
          <DetailRow label="Disability Status" value={hasDisabilityText} />
          <DetailRow label="Marital Status" value={profile.familyDetails?.maritalStatus} />
          <DetailRow
            label="Family Size"
            value={
              profile.familyDetails?.familySize
                ? `${profile.familyDetails.familySize} members`
                : ''
            }
          />
          <DetailRow
            label="Dependents"
            value={
              profile.familyDetails?.dependents !== null &&
              profile.familyDetails?.dependents !== undefined
                ? String(profile.familyDetails.dependents)
                : ''
            }
          />
        </div>
      </section>
    </div>
  );
};

export default ProfileSummary;

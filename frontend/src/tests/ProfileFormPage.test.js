import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import ProfileFormPage from '../pages/ProfileFormPage/ProfileFormPage';
import * as authService from '../services/authService';
import * as profileService from '../services/profileService';

jest.mock('../services/authService');
jest.mock('../services/profileService');

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const baseUser = {
  id: 'u1',
  fullName: 'Priya Deshmukh',
  email: 'priya@example.com',
  profileCompleted: false,
  profileCompletionPercentage: 11,
  missingProfileFields: [],
};

const renderProfileForm = async () => {
  authService.getCurrentUser.mockResolvedValueOnce({ success: true, user: baseUser });
  profileService.fetchProfile.mockResolvedValueOnce({ success: true, profile: baseUser });

  render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter>
          <ProfileFormPage mode="create" />
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>
  );

  await screen.findByText(/Step 1: Personal Information/i);
};

describe('ProfileFormPage Multi-Step Form', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('validates Step 1, auto-calculates age from DOB, and submits all 5 steps', async () => {
    await renderProfileForm();

    // Try advancing without DOB/State/District
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));
    expect(await screen.findByText(/Date of birth is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Please select your state/i)).toBeInTheDocument();
    expect(screen.getByText(/District is required/i)).toBeInTheDocument();

    // Fill Step 1
    fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
      target: { value: '2000-01-01' },
    });
    expect(screen.getByText(/years/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/State \/ Union Territory/i), {
      target: { value: 'Maharashtra' },
    });
    fireEvent.change(screen.getByLabelText(/District/i), {
      target: { value: 'Pune' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));

    // Step 2: Financial Information
    expect(await screen.findByText(/Step 2: Financial Information/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Annual Family Income/i), {
      target: { value: '240000' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));

    // Step 3: Education Information
    expect(await screen.findByText(/Step 3: Education Information/i)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(/Education Qualification/i), {
      target: { value: 'Graduate' },
    });
    fireEvent.change(screen.getByLabelText(/Current Education Status/i), {
      target: { value: 'Completed' },
    });
    fireEvent.change(screen.getByLabelText(/Course \/ Stream/i), {
      target: { value: 'B.Sc Computer Science' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));

    // Step 4: Occupation Information
    expect(await screen.findByText(/Step 4: Occupation Information/i)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Farmer'));
    fireEvent.click(screen.getByRole('button', { name: /Next Step/i }));

    // Step 5: Additional Information
    expect(await screen.findByText(/Step 5: Additional Information/i)).toBeInTheDocument();

    profileService.createProfile.mockResolvedValueOnce({
      success: true,
      profile: { ...baseUser, occupation: 'Farmer', profileCompleted: true, profileCompletionPercentage: 100 },
    });

    fireEvent.click(screen.getByRole('button', { name: /Save Citizen Profile/i }));

    await waitFor(() => {
      expect(profileService.createProfile).toHaveBeenCalledWith(
        expect.objectContaining({
          fullName: 'Priya Deshmukh',
          state: 'Maharashtra',
          district: 'Pune',
          annualFamilyIncome: 240000,
          education: 'Graduate',
          educationStatus: 'Completed',
          course: 'B.Sc Computer Science',
          occupation: 'Farmer',
        })
      );
    });

    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });
});

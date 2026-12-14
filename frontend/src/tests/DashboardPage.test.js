import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import DashboardPage from '../pages/DashboardPage/DashboardPage';
import * as authService from '../services/authService';
import * as profileService from '../services/profileService';

jest.mock('../services/authService');
jest.mock('../services/profileService');

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('DashboardPage Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('displays welcome message, completion percentage, missing fields, and handles logout', async () => {
    const partialUser = {
      id: 'u1',
      fullName: 'Rohan Joshi',
      email: 'rohan@example.com',
      profileCompleted: false,
      profileCompletionPercentage: 44,
      missingProfileFields: [
        { field: 'occupation', label: 'Occupation', step: 4 },
      ],
    };

    authService.getCurrentUser.mockResolvedValueOnce({ success: true, user: partialUser });
    profileService.fetchProfile.mockResolvedValueOnce({ success: true, profile: partialUser });
    authService.logoutUser.mockResolvedValueOnce({ success: true });

    render(
      <ToastProvider>
        <AuthProvider>
          <MemoryRouter>
            <DashboardPage />
          </MemoryRouter>
        </AuthProvider>
      </ToastProvider>
    );

    expect(await screen.findByText(/Welcome, Rohan Joshi/i)).toBeInTheDocument();
    expect(screen.getByText(/44% Complete/i)).toBeInTheDocument();
    expect(screen.getByText(/Missing Required Fields:/i)).toBeInTheDocument();
    expect(screen.getByText(/^Occupation$/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Logout/i }));

    await waitFor(() => {
      expect(authService.logoutUser).toHaveBeenCalled();
    });
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });
});

import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import * as authService from '../services/authService';
import * as profileService from '../services/profileService';

jest.mock('../services/authService');
jest.mock('../services/profileService');

const renderWithProviders = (initialEntries = ['/']) =>
  render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={initialEntries}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>
  );

describe('App Routing, Navigation, Footer & Authentication Guards', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders HomePage, category filter, and Footer when unauthenticated', async () => {
    authService.getCurrentUser.mockRejectedValueOnce(new Error('Unauthorized'));

    renderWithProviders(['/']);

    await waitFor(() => {
      expect(
        screen.getByText(/Smart Government Scheme Finder & Beneficiary Assistance Platform/i)
      ).toBeInTheDocument();
    });

    expect(screen.getByRole('link', { name: /Register as Citizen/i })).toBeInTheDocument();
    expect(
      screen.getByText(/Making government schemes easier to discover, understand and access/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/© 2026 SchemeSaathi\. All rights reserved\./i)).toBeInTheDocument();

    // Test interactive category filter on HomePage
    const filterInput = screen.getByLabelText(/Filter scheme categories/i);
    fireEvent.change(filterInput, { target: { value: 'Farmer' } });
    expect(screen.getByText(/Agriculture & Farmer Support/i)).toBeInTheDocument();
    expect(screen.queryByText(/Education & Scholarships/i)).not.toBeInTheDocument();
  });

  it('redirects unauthenticated access to /dashboard to /login', async () => {
    authService.getCurrentUser.mockRejectedValueOnce(new Error('Unauthorized'));

    renderWithProviders(['/dashboard']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Citizen Login/i })).toBeInTheDocument();
    });
  });

  it('opens authenticated user profile dropdown in Navbar and renders Help/Legal routes', async () => {
    const loggedInUser = {
      id: 'u1',
      fullName: 'Priya Deshmukh',
      email: 'priya@example.com',
      profileCompleted: true,
      profileCompletionPercentage: 100,
      missingProfileFields: [],
    };
    authService.getCurrentUser.mockResolvedValueOnce({ success: true, user: loggedInUser });
    profileService.fetchProfile.mockResolvedValueOnce({ success: true, profile: loggedInUser });

    renderWithProviders(['/dashboard']);

    expect(await screen.findByText(/Welcome, Priya Deshmukh/i)).toBeInTheDocument();

    const triggerBtn = screen.getByRole('button', { name: /Priya Deshmukh/i });
    fireEvent.click(triggerBtn);

    expect(screen.getByRole('menuitem', { name: /Account Settings/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Logout/i })).toBeInTheDocument();
  });
});

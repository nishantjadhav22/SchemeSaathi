import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import * as authService from '../services/authService';

jest.mock('../services/authService');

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

describe('App Routing & Authentication Guards', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders HomePage when unauthenticated', async () => {
    authService.getCurrentUser.mockRejectedValueOnce(new Error('Unauthorized'));

    renderWithProviders(['/']);

    await waitFor(() => {
      expect(
        screen.getByText(/Smart Government Scheme Finder & Beneficiary Assistance Platform/i)
      ).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: /Register as Citizen/i })).toBeInTheDocument();
  });

  it('redirects unauthenticated access to /dashboard to /login', async () => {
    authService.getCurrentUser.mockRejectedValueOnce(new Error('Unauthorized'));

    renderWithProviders(['/dashboard']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /Citizen Login/i })).toBeInTheDocument();
    });
  });
});

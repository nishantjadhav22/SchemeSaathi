import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import RegisterPage from '../pages/RegisterPage/RegisterPage';
import * as authService from '../services/authService';

jest.mock('../services/authService');

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const renderRegisterPage = async () => {
  authService.getCurrentUser.mockRejectedValueOnce(new Error('Unauthorized'));
  render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter>
          <RegisterPage />
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>
  );
  await waitFor(() => expect(authService.getCurrentUser).toHaveBeenCalled());
};

describe('RegisterPage Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows validation errors on empty submit and password mismatch', async () => {
    await renderRegisterPage();

    fireEvent.click(screen.getByRole('button', { name: /Create Citizen Account/i }));

    expect(await screen.findByText(/Full name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Password is required/i)).toBeInTheDocument();
    expect(screen.getByText(/You must accept the Terms/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Aarav Sharma' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'aarav@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'Password@123' },
    });
    fireEvent.change(screen.getByLabelText(/^Confirm Password/i), {
      target: { value: 'Mismatch@123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Create Citizen Account/i }));
    expect(await screen.findByText(/Passwords do not match/i)).toBeInTheDocument();
  });

  it('toggles password visibility and submits valid registration', async () => {
    await renderRegisterPage();

    const passwordInput = screen.getByLabelText(/^Password/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: /^Show password$/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    authService.registerUser.mockResolvedValueOnce({
      success: true,
      user: { id: '123', fullName: 'Aarav Sharma', email: 'aarav@example.com' },
    });

    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Aarav Sharma' } });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'aarav@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Mobile Number/i), {
      target: { value: '9876543210' },
    });
    fireEvent.change(passwordInput, { target: { value: 'Password@123' } });
    fireEvent.change(screen.getByLabelText(/^Confirm Password/i), {
      target: { value: 'Password@123' },
    });
    fireEvent.click(screen.getByRole('checkbox'));

    fireEvent.click(screen.getByRole('button', { name: /Create Citizen Account/i }));

    await waitFor(() => {
      expect(authService.registerUser).toHaveBeenCalledWith({
        fullName: 'Aarav Sharma',
        email: 'aarav@example.com',
        mobileNumber: '9876543210',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        acceptedTerms: true,
      });
    });

    expect(mockNavigate).toHaveBeenCalledWith('/profile/create', { replace: true });
  });
});

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
import LoginPage from '../pages/LoginPage/LoginPage';
import * as authService from '../services/authService';

jest.mock('../services/authService');

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

const renderLoginPage = async () => {
  authService.getCurrentUser.mockRejectedValueOnce(new Error('Unauthorized'));
  render(
    <ToastProvider>
      <AuthProvider>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </AuthProvider>
    </ToastProvider>
  );
  await waitFor(() => expect(authService.getCurrentUser).toHaveBeenCalled());
};

describe('LoginPage Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('displays validation errors when submitting empty credentials', async () => {
    await renderLoginPage();

    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(await screen.findByText(/Email address is required/i)).toBeInTheDocument();
    expect(screen.getByText(/Password is required/i)).toBeInTheDocument();
  });

  it('displays server error on invalid credentials', async () => {
    await renderLoginPage();

    authService.loginUser.mockRejectedValueOnce({
      response: { data: { message: 'Invalid email or password.' } },
    });

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'citizen@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'WrongPassword@1' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(await screen.findByText(/Invalid email or password/i)).toBeInTheDocument();
  });

  it('logs in successfully and navigates to dashboard', async () => {
    await renderLoginPage();

    authService.loginUser.mockResolvedValueOnce({
      success: true,
      user: { id: '1', fullName: 'Priya Deshmukh', email: 'priya@example.com' },
    });

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'priya@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^Password/i), {
      target: { value: 'Password@123' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Sign In/i }));

    await waitFor(() => {
      expect(authService.loginUser).toHaveBeenCalledWith({
        email: 'priya@example.com',
        password: 'Password@123',
        rememberMe: true,
      });
    });

    expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
  });
});

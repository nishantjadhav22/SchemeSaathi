import React from 'react';
import { Loader2 } from 'lucide-react';
import './LoadingSpinner.css';

const LoadingSpinner = ({ fullPage = false, message = 'Loading...' }) => {
  return (
    <div
      className={fullPage ? 'spinner-container spinner-fullpage' : 'spinner-container'}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="spinner-icon" size={fullPage ? 36 : 22} />
      {message && <p className="spinner-message">{message}</p>}
    </div>
  );
};

export default LoadingSpinner;

import React from 'react';
import { Link } from 'react-router-dom';
import { FileQuestion, ArrowLeft } from 'lucide-react';
import useAuth from '../../hooks/useAuth';
import './NotFoundPage.css';

const NotFoundPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="not-found-page">
      <div className="container not-found-container">
        <div className="card not-found-card">
          <FileQuestion size={44} className="not-found-icon" />
          <h1>Page Not Found</h1>
          <p>The page you requested does not exist on the SchemeSaathi Citizen Portal.</p>
          <Link to={isAuthenticated ? '/dashboard' : '/'} className="btn btn-primary">
            <ArrowLeft size={17} />
            <span>{isAuthenticated ? 'Return to Dashboard' : 'Return to Home'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;

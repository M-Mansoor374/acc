import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { isAuthenticated } from '../utils/auth';

const ProtectedRoute = ({ children }) => {
  const location = useLocation();
  const authenticated = isAuthenticated();

  // If not authenticated, redirect to login/portal page
  if (!authenticated) {
    return <Navigate to="/portal" replace state={{ from: location }} />;
  }

  return children;
};

export default ProtectedRoute;











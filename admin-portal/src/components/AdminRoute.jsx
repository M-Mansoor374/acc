import React, { useEffect, useState, useRef } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { API_ENDPOINTS, apiRequest } from '../config/api';

const AdminRoute = ({ children }) => {
  const location = useLocation();
  const [isValidating, setIsValidating] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const hasValidated = useRef(false);

  useEffect(() => {
    // Prevent multiple validations
    if (hasValidated.current) return;
    
    const validateToken = async () => {
      hasValidated.current = true;
      const token = localStorage.getItem('acceptopia-admin-token') || sessionStorage.getItem('acceptopia-admin-token');
      
      if (!token) {
        setIsAuthorized(false);
        setIsValidating(false);
        return;
      }

      try {
        // Verify token with backend using API configuration
        const data = await apiRequest(API_ENDPOINTS.auth.me);
        if (data.success && data.data) {
          sessionStorage.setItem('acceptopia-admin-authenticated', 'true');
          sessionStorage.setItem('acceptopia-admin-role', data.data.role || 'admin');
          setIsAuthorized(true);
        } else {
          setIsAuthorized(false);
        }
      } catch (error) {
        console.error('Token validation error:', error);
        setIsAuthorized(false);
      } finally {
        setIsValidating(false);
      }
    };

    validateToken();
  }, []); // Empty deps - only run once on mount

  if (isValidating) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  if (!isAuthorized) {
    return <Navigate to="/admin-login" replace />;
  }

  return children;
};

export default AdminRoute;


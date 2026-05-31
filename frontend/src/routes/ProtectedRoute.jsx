import { Box, CircularProgress } from '@mui/material';
import { Navigate } from 'react-router-dom';
import useAuthStore from '../hooks/useAuthStore';
import { hasAnyRole } from '../utils/auth';

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { isAuthenticated, loading, initialized, user } = useAuthStore();

  if (loading || !initialized) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: '#f7f8fc',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!hasAnyRole(user, allowedRoles)) {
    return <Navigate to="/acces-refuse" replace />;
  }

  return children;
};

export default ProtectedRoute;

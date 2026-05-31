import { Box, Snackbar, Alert, useMediaQuery, useTheme } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import useAppStore from '../../hooks/useAppStore';

const AdminLayout = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const { sidebarOpen, sidebarMobileOpen, closeSidebar, closeSidebarMobile, snackbar, hideSnackbar } = useAppStore();

  const handlePageInteraction = () => {
    if (isMobile && sidebarMobileOpen) {
      closeSidebarMobile();
      return;
    }

    if (!isMobile && sidebarOpen) {
      closeSidebar();
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        bgcolor: '#f7f8fc',
      }}
    >
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          width: '100%',
          transition: isMobile ? 'none' : 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          minHeight: '100vh',
        }}
      >
        {/* Topbar */}
        <Topbar />

        {/* Page Content */}
        <Box
          component="main"
          onClick={handlePageInteraction}
          sx={{
            flex: 1,
            p: { xs: 2, sm: 3 },
            overflow: 'auto',
            position: 'relative',
            background: `
              radial-gradient(circle at top right, rgba(59,130,246,0.08), transparent 18%),
              radial-gradient(circle at bottom left, rgba(20,184,166,0.08), transparent 16%),
              linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)
            `,
          }}
        >
          <Outlet />
        </Box>
      </Box>

      {/* Global Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={hideSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        sx={{
          '& .MuiSnackbar-root': {
            bottom: 24,
          },
        }}
      >
        <Alert
          onClose={hideSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            borderRadius: 2,
            fontWeight: 500,
            boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
            minWidth: 280,
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminLayout;

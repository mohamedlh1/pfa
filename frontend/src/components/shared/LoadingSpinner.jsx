import { Box, CircularProgress, Typography } from '@mui/material';

export default function LoadingSpinner({ message = 'Chargement...' }) {
  return (
    <Box
      className="flex flex-col items-center justify-center"
      sx={{
        py: 8,
        px: 4,
        width: '100%',
        minHeight: 200,
      }}
    >
      <CircularProgress
        size={40}
        thickness={4}
        sx={{
          color: 'primary.main',
          mb: 2,
        }}
      />
      {message && (
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            fontWeight: 500,
          }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );
}

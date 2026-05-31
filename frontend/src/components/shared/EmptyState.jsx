import { Box, Typography, Button } from '@mui/material';

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) {
  return (
    <Box
      className="flex flex-col items-center justify-center text-center"
      sx={{
        py: 8,
        px: 4,
        width: '100%',
      }}
    >
      {Icon && (
        <Box
          sx={{
            width: 72,
            height: 72,
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#f0f4f8',
            mb: 3,
          }}
        >
          <Icon sx={{ fontSize: 36, color: '#a0aec0' }} />
        </Box>
      )}

      <Typography
        variant="h6"
        sx={{
          fontWeight: 600,
          color: 'text.primary',
          mb: 1,
          fontSize: '1.1rem',
        }}
      >
        {title}
      </Typography>

      {description && (
        <Typography
          variant="body2"
          sx={{
            color: 'text.secondary',
            maxWidth: 360,
            lineHeight: 1.7,
            mb: actionLabel ? 3 : 0,
          }}
        >
          {description}
        </Typography>
      )}

      {actionLabel && onAction && (
        <Button
          variant="contained"
          disableElevation
          onClick={onAction}
          sx={{
            mt: 1,
            px: 4,
            borderRadius: 2,
            textTransform: 'none',
            fontWeight: 600,
          }}
        >
          {actionLabel}
        </Button>
      )}
    </Box>
  );
}

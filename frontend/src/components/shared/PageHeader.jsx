import { Typography, Box, Breadcrumbs, Link } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

export default function PageHeader({ title, subtitle, breadcrumbs, children }) {
  return (
    <Box
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6"
      sx={{ width: '100%' }}
    >
      <Box>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumbs
            separator={<NavigateNextIcon sx={{ fontSize: 16 }} />}
            sx={{ mb: 1, '& .MuiBreadcrumbs-li': { fontSize: '0.8125rem' } }}
          >
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return isLast ? (
                <Typography
                  key={index}
                  variant="caption"
                  sx={{ color: 'text.secondary', fontWeight: 500 }}
                >
                  {crumb.label}
                </Typography>
              ) : (
                <Link
                  key={index}
                  href={crumb.href || '#'}
                  underline="hover"
                  variant="caption"
                  sx={{ color: 'primary.main', fontWeight: 500 }}
                  onClick={(e) => {
                    if (crumb.onClick) {
                      e.preventDefault();
                      crumb.onClick();
                    }
                  }}
                >
                  {crumb.label}
                </Link>
              );
            })}
          </Breadcrumbs>
        )}

        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: 'text.primary',
            fontSize: { xs: '1.25rem', sm: '1.5rem' },
            lineHeight: 1.3,
          }}
        >
          {title}
        </Typography>

        {subtitle && (
          <Typography
            variant="body2"
            sx={{
              color: 'text.secondary',
              mt: 0.5,
              maxWidth: 500,
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>

      {children && (
        <Box className="flex items-center gap-2 flex-shrink-0">
          {children}
        </Box>
      )}
    </Box>
  );
}

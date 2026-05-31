import { Card, CardContent, Box, Typography, useTheme } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';

const colorMap = {
  primary: { bg: 'linear-gradient(135deg, #1e3a5f 0%, #2c5282 100%)', iconBg: 'rgba(255,255,255,0.15)', text: '#ffffff' },
  secondary: { bg: 'linear-gradient(135deg, #e8913a 0%, #f6ad55 100%)', iconBg: 'rgba(255,255,255,0.2)', text: '#ffffff' },
  success: { bg: 'linear-gradient(135deg, #38a169 0%, #68d391 100%)', iconBg: 'rgba(255,255,255,0.15)', text: '#ffffff' },
  error: { bg: 'linear-gradient(135deg, #e53e3e 0%, #fc8181 100%)', iconBg: 'rgba(255,255,255,0.15)', text: '#ffffff' },
  warning: { bg: 'linear-gradient(135deg, #dd6b20 0%, #f6ad55 100%)', iconBg: 'rgba(255,255,255,0.2)', text: '#ffffff' },
  info: { bg: 'linear-gradient(135deg, #3182ce 0%, #63b3ed 100%)', iconBg: 'rgba(255,255,255,0.15)', text: '#ffffff' },
  light: { bg: 'linear-gradient(135deg, #f7fafc 0%, #edf2f7 100%)', iconBg: 'rgba(30,58,95,0.08)', text: '#1a202c' },
};

export default function StatCard({
  title,
  value,
  icon: Icon,
  change,
  changeType = 'increase',
  color = 'primary',
  subtitle,
}) {
  const theme = useTheme();
  const palette = colorMap[color] || colorMap.primary;

  return (
    <Card
      elevation={0}
      sx={{
        background: palette.bg,
        borderRadius: 3,
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'default',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `0 12px 28px rgba(0,0,0,0.18)`,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          top: '-50%',
          right: '-30%',
          width: '60%',
          height: '100%',
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '50%',
          pointerEvents: 'none',
        },
      }}
    >
      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Box className="flex items-center justify-between mb-3">
          <Typography
            variant="body2"
            sx={{
              color: color === 'light' ? 'text.secondary' : 'rgba(255,255,255,0.85)',
              fontWeight: 500,
              fontSize: '0.875rem',
              letterSpacing: '0.01em',
            }}
          >
            {title}
          </Typography>

          {Icon && (
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: palette.iconBg,
                backdropFilter: 'blur(4px)',
              }}
            >
              <Icon
                sx={{
                  fontSize: 24,
                  color: color === 'light' ? theme.palette.primary.main : '#ffffff',
                }}
              />
            </Box>
          )}
        </Box>

        <Typography
          variant="h4"
          sx={{
            color: palette.text,
            fontWeight: 700,
            fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' },
            lineHeight: 1.2,
            mb: subtitle ? 0.5 : (change != null ? 1.5 : 0),
          }}
        >
          {value}
        </Typography>

        {subtitle && (
          <Typography
            variant="caption"
            sx={{
              color: color === 'light' ? 'text.secondary' : 'rgba(255,255,255,0.7)',
              display: 'block',
              mb: change != null ? 1 : 0,
            }}
          >
            {subtitle}
          </Typography>
        )}

        {change != null && (
          <Box className="flex items-center gap-1 mt-1">
            {changeType === 'increase' ? (
              <TrendingUpIcon sx={{ fontSize: 16, color: color === 'light' ? 'success.main' : '#bbf7d0' }} />
            ) : (
              <TrendingDownIcon sx={{ fontSize: 16, color: color === 'light' ? 'error.main' : '#fecaca' }} />
            )}
            <Typography
              variant="caption"
              sx={{
                fontWeight: 600,
                color:
                  changeType === 'increase'
                    ? color === 'light' ? 'success.main' : '#bbf7d0'
                    : color === 'light' ? 'error.main' : '#fecaca',
              }}
            >
              {changeType === 'increase' ? '+' : ''}{change}%
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: color === 'light' ? 'text.secondary' : 'rgba(255,255,255,0.6)',
                ml: 0.5,
              }}
            >
              vs mois dernier
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

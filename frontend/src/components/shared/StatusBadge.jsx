import { Chip } from '@mui/material';
import { getStatusColor, getStatusLabel } from '../../utils/formatters';

export default function StatusBadge({ statut, size = 'small' }) {
  const color = getStatusColor(statut);
  const label = getStatusLabel(statut);

  return (
    <Chip
      label={label}
      color={color}
      size={size}
      variant="filled"
      sx={{
        fontWeight: 600,
        fontSize: size === 'small' ? '0.75rem' : '0.8125rem',
        letterSpacing: '0.02em',
        borderRadius: '8px',
        ...(color === 'default' && {
          backgroundColor: '#edf2f7',
          color: '#4a5568',
        }),
      }}
    />
  );
}

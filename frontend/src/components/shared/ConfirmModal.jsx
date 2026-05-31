import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import DeleteIcon from '@mui/icons-material/Delete';
import InfoIcon from '@mui/icons-material/Info';

const severityIcons = {
  error: DeleteIcon,
  warning: WarningAmberIcon,
  info: InfoIcon,
};

const severityColors = {
  error: '#e53e3e',
  warning: '#dd6b20',
  info: '#3182ce',
};

export default function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title = 'Confirmer la suppression',
  message = 'Êtes-vous sûr de vouloir supprimer cet élément ?',
  confirmLabel = 'Supprimer',
  cancelLabel = 'Annuler',
  severity = 'error',
}) {
  const IconComponent = severityIcons[severity] || severityIcons.error;
  const severityColor = severityColors[severity] || severityColors.error;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          p: 1,
          boxShadow: '0 25px 50px rgba(0,0,0,0.15)',
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box className="flex items-center gap-2">
          <Box
            sx={{
              width: 42,
              height: 42,
              borderRadius: 2.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: `${severityColor}12`,
            }}
          >
            <IconComponent sx={{ fontSize: 24, color: severityColor }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 600, fontSize: '1.1rem' }}>
            {title}
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ py: 1 }}>
        <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7, pl: 0.5 }}>
          {message}
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, pt: 2, gap: 1 }}>
        <Button
          onClick={onClose}
          variant="text"
          sx={{
            color: 'text.secondary',
            fontWeight: 600,
            px: 3,
            '&:hover': { backgroundColor: '#f7fafc' },
          }}
        >
          {cancelLabel}
        </Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          disableElevation
          sx={{
            backgroundColor: severityColor,
            fontWeight: 600,
            px: 3,
            '&:hover': {
              backgroundColor: severityColor,
              filter: 'brightness(0.9)',
            },
          }}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

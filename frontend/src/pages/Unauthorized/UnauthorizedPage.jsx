import { Box, Button, Paper, Stack, Typography } from '@mui/material';
import { HomeRounded } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

export default function UnauthorizedPage() {
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: '60vh', display: 'grid', placeItems: 'center' }}>
      <Paper
        elevation={0}
        sx={{
          maxWidth: 560,
          width: '100%',
          p: 4,
          borderRadius: 4,
          textAlign: 'center',
          border: '1px solid rgba(148,163,184,0.20)',
        }}
      >
        <Stack spacing={2}>
          <Typography sx={{ fontWeight: 900, fontSize: '1.5rem', color: '#0f172a' }}>
            Accès refusé
          </Typography>
          <Typography sx={{ color: '#64748b' }}>
            Votre compte est connecté, mais vous n&apos;avez pas les permissions nécessaires pour accéder à cette page.
          </Typography>
          <Box>
            <Button
              variant="contained"
              startIcon={<HomeRounded />}
              onClick={() => navigate('/')}
              sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700 }}
            >
              Retour au tableau de bord
            </Button>
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
}

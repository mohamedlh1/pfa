import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  AddRounded,
  EditOutlined,
  PowerSettingsNewRounded,
  VisibilityOutlined,
} from '@mui/icons-material';
import { ConfirmModal, DataTable, PageHeader } from '../../components/shared';
import api, { endpoints } from '../../services/api';
import useAppStore from '../../hooks/useAppStore';
import useAuthStore from '../../hooks/useAuthStore';

const emptyForm = {
  nom_prenom: '',
  phone: '',
  username: '',
  password: '',
  role: 'USER',
};

const roleOptions = [
  { value: 'USER', label: 'Utilisateur' },
  { value: 'ADMIN', label: 'Administrateur' },
];

const roleLabel = (role) => (role === 'ADMIN' ? 'Administrateur' : 'Utilisateur');

const statusLabel = (status) => (status ? 'Actif' : 'Inactif');

const getInitials = (value) =>
  (value || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'AD';

const statusChipSx = (status) => ({
  fontWeight: 700,
  borderRadius: '10px',
  backgroundColor: status ? '#dcfce7' : '#fee2e2',
  color: status ? '#166534' : '#b91c1c',
});

function UserFormDialog({
  open,
  mode,
  form,
  formErrors,
  saving,
  error,
  onClose,
  onChange,
  onSubmit,
}) {
  const isEdit = mode === 'edit';

  return (
    <Dialog
      open={open}
      onClose={saving ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          overflow: 'hidden',
        },
      }}
    >
      <DialogTitle sx={{ pb: 1.5 }}>
        <Typography sx={{ fontWeight: 800, fontSize: '1.2rem' }}>
          {isEdit ? 'Modifier utilisateur' : 'Ajouter un utilisateur'}
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ pt: 1 }}>
        <Stack spacing={2.25}>
          {error && (
            <Alert severity="error" sx={{ borderRadius: 2.5 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label="Nom et prenom"
                name="nom_prenom"
                value={form.nom_prenom}
                onChange={onChange}
                error={Boolean(formErrors.nom_prenom)}
                helperText={formErrors.nom_prenom}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Telephone"
                name="phone"
                value={form.phone}
                onChange={onChange}
                error={Boolean(formErrors.phone)}
                helperText={formErrors.phone}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Username"
                name="username"
                value={form.username}
                onChange={onChange}
                error={Boolean(formErrors.username)}
                helperText={formErrors.username}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                select
                fullWidth
                label="Role"
                name="role"
                value={form.role}
                onChange={onChange}
                error={Boolean(formErrors.role)}
                helperText={formErrors.role}
              >
                {roleOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label="Mot de passe"
                name="password"
                type="password"
                value={form.password}
                onChange={onChange}
                error={Boolean(formErrors.password)}
                helperText={
                  formErrors.password ||
                  (isEdit ? 'Laisser vide pour conserver le mot de passe' : 'Minimum 8 caracteres')
                }
              />
            </Grid>
          </Grid>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1.5 }}>
        <Button onClick={onClose} disabled={saving} sx={{ fontWeight: 600 }}>
          Annuler
        </Button>
        <Button
          onClick={onSubmit}
          variant="contained"
          disabled={saving}
          startIcon={saving ? <CircularProgress size={16} color="inherit" /> : null}
          sx={{ fontWeight: 700 }}
        >
          {isEdit ? 'Enregistrer' : 'Ajouter'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

function UserDetailsDialog({ open, user, onClose }) {
  const details = user
    ? [
        { label: 'Nom et prenom', value: user.nom_prenom },
        { label: 'Username', value: user.username },
        { label: 'Telephone', value: user.phone || '-' },
        { label: 'Role', value: roleLabel(user.role) },
        { label: 'Statut', value: statusLabel(user.status) },
      ]
    : [];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Typography sx={{ fontWeight: 800, fontSize: '1.2rem' }}>
          Detail utilisateur
        </Typography>
      </DialogTitle>

      <DialogContent>
        {user && (
          <Stack spacing={2.2}>
            <Box
              sx={{
                p: 2.5,
                borderRadius: 3,
                background: 'linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%)',
                border: '1px solid #dbeafe',
              }}
            >
              <Stack direction="row" spacing={1.2} alignItems="center">
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    display: 'grid',
                    placeItems: 'center',
                    bgcolor: '#2563eb',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '1rem',
                  }}
                >
                  {getInitials(user.nom_prenom)}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 800, color: '#0f172a' }}>
                    {user.nom_prenom}
                  </Typography>
                  <Typography sx={{ color: '#64748b', fontSize: '0.9rem' }}>
                    @{user.username}
                  </Typography>
                </Box>
                <Chip label={statusLabel(user.status)} size="small" sx={statusChipSx(user.status)} />
              </Stack>
            </Box>

            <Grid container spacing={2}>
              {details.map((item) => (
                <Grid key={item.label} size={{ xs: 12, sm: 6 }}>
                  <Box
                    sx={{
                      p: 1.8,
                      borderRadius: 3,
                      border: '1px solid #e2e8f0',
                      bgcolor: '#fff',
                    }}
                  >
                    <Typography
                      sx={{
                        color: '#64748b',
                        fontSize: '0.78rem',
                        mb: 0.4,
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                      }}
                    >
                      {item.label}
                    </Typography>
                    <Typography sx={{ color: '#0f172a', fontWeight: 700 }}>
                      {item.value}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Stack>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} variant="contained" sx={{ fontWeight: 700 }}>
          Fermer
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default function UsersPage() {
  const showSnackbar = useAppStore((state) => state.showSnackbar);
  const currentUser = useAuthStore((state) => state.user);

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('create');
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusModal, setStatusModal] = useState({
    open: false,
    user: null,
    loading: false,
    targetStatus: true,
  });

  const loadUsers = async () => {
    setLoading(true);
    setPageError('');
    try {
      const { data } = await api.get(endpoints.users.list);
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      setPageError(
        error?.response?.data?.message || 'Impossible de charger les utilisateurs.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const activeUsersCount = useMemo(
    () => users.filter((user) => user.status !== false).length,
    [users]
  );

  const inactiveUsersCount = useMemo(
    () => users.filter((user) => user.status === false).length,
    [users]
  );

  const adminsCount = useMemo(
    () => users.filter((user) => user.role === 'ADMIN').length,
    [users]
  );

  const resetFormState = () => {
    setForm(emptyForm);
    setFormErrors({});
    setFormError('');
    setSelectedUser(null);
  };

  const handleOpenCreate = () => {
    resetFormState();
    setFormMode('create');
    setFormOpen(true);
  };

  const handleOpenEdit = (user) => {
    setSelectedUser(user);
    setForm({
      nom_prenom: user.nom_prenom || '',
      phone: user.phone || '',
      username: user.username || '',
      password: '',
      role: user.role || 'USER',
    });
    setFormErrors({});
    setFormError('');
    setFormMode('edit');
    setFormOpen(true);
  };

  const handleOpenDetails = (user) => {
    setSelectedUser(user);
    setDetailsOpen(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: '' }));
    if (formError) {
      setFormError('');
    }
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!form.nom_prenom.trim()) nextErrors.nom_prenom = 'Le nom et prenom sont requis';
    if (!form.phone.trim()) nextErrors.phone = 'Le telephone est requis';
    if (!form.username.trim()) nextErrors.username = 'Le username est requis';
    if (!form.role.trim()) nextErrors.role = 'Le role est requis';
    const passwordValue = form.password.trim();
    if (formMode === 'create' && !passwordValue) {
      nextErrors.password = 'Le mot de passe est requis';
    } else if (passwordValue && passwordValue.length < 8) {
      nextErrors.password = 'Le mot de passe doit contenir au moins 8 caracteres';
    }

    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setSaving(true);
    setFormError('');

    try {
      const payload = {
        nom_prenom: form.nom_prenom.trim(),
        phone: form.phone.trim(),
        username: form.username.trim(),
        role: form.role,
        ...(form.password.trim() ? { password: form.password } : {}),
      };

      if (formMode === 'create') {
        await api.post(endpoints.users.create, payload);
        showSnackbar('Utilisateur ajoute avec succes', 'success');
      } else if (selectedUser) {
        await api.put(endpoints.users.update(selectedUser.id), payload);
        showSnackbar('Utilisateur modifie avec succes', 'success');
      }

      setFormOpen(false);
      resetFormState();
      await loadUsers();
    } catch (error) {
      const validationErrors = error?.response?.data?.validationErrors;
      if (validationErrors) {
        setFormErrors(validationErrors);
      }
      setFormError(
        error?.response?.data?.message || "Impossible d'enregistrer l'utilisateur."
      );
    } finally {
      setSaving(false);
    }
  };

  const openStatusModal = (user) => {
    setStatusModal({
      open: true,
      user,
      loading: false,
      targetStatus: user.status === false,
    });
  };

  const handleToggleStatus = async () => {
    if (!statusModal.user) {
      return;
    }

    setStatusModal((prev) => ({ ...prev, loading: true }));
    try {
      const endpoint = statusModal.targetStatus
        ? endpoints.users.activate
        : endpoints.users.desactivate;

      await api.put(endpoint(statusModal.user.id));
      showSnackbar(
        `Utilisateur ${statusModal.targetStatus ? 'active' : 'desactive'} avec succes`,
        'success'
      );
      setStatusModal({
        open: false,
        user: null,
        loading: false,
        targetStatus: true,
      });
      await loadUsers();
    } catch (error) {
      setStatusModal((prev) => ({ ...prev, loading: false }));
      showSnackbar(
        error?.response?.data?.message ||
          'Impossible de modifier le statut de cet utilisateur.',
        'error'
      );
    }
  };

  const columns = [
    {
      id: 'nom_prenom',
      label: 'Utilisateur',
      render: (value, row) => (
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              bgcolor: '#dbeafe',
              color: '#1d4ed8',
              fontWeight: 800,
            }}
          >
            {getInitials(value)}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700, color: '#0f172a', lineHeight: 1.2 }}>
              {value}
            </Typography>
            <Typography sx={{ color: '#64748b', fontSize: '0.78rem' }}>
              @{row.username}
            </Typography>
          </Box>
        </Stack>
      ),
    },
    {
      id: 'phone',
      label: 'Telephone',
      render: (value) => (
        <Typography sx={{ color: '#475569', fontWeight: 500 }}>{value || '-'}</Typography>
      ),
    },
    {
      id: 'role',
      label: 'Role',
      render: (value) => (
        <Chip
          label={roleLabel(value)}
          size="small"
          sx={{
            fontWeight: 700,
            borderRadius: '10px',
            backgroundColor: value === 'ADMIN' ? '#dbeafe' : '#f1f5f9',
            color: value === 'ADMIN' ? '#1d4ed8' : '#475569',
          }}
        />
      ),
    },
    {
      id: 'status',
      label: 'Statut',
      render: (value) => (
        <Chip
          label={statusLabel(value)}
          size="small"
          sx={statusChipSx(value)}
        />
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Utilisateurs"
        subtitle="Gerer les comptes internes et leurs permissions"
      >
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={handleOpenCreate}
          sx={{ fontWeight: 700, borderRadius: 2.5 }}
        >
          Ajouter un utilisateur
        </Button>
      </PageHeader>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 3 }}>
          <Box sx={{ p: 2.4, borderRadius: 4, bgcolor: '#fff', border: '1px solid #e2e8f0' }}>
            <Typography sx={{ color: '#64748b', fontSize: '0.84rem' }}>
              Total utilisateurs
            </Typography>
            <Typography sx={{ color: '#0f172a', fontSize: '1.9rem', fontWeight: 900, mt: 0.6 }}>
              {users.length}
            </Typography>
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Box sx={{ p: 2.4, borderRadius: 4, bgcolor: '#fff', border: '1px solid #e2e8f0' }}>
            <Typography sx={{ color: '#64748b', fontSize: '0.84rem' }}>Actifs</Typography>
            <Typography sx={{ color: '#0f172a', fontSize: '1.9rem', fontWeight: 900, mt: 0.6 }}>
              {activeUsersCount}
            </Typography>
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Box sx={{ p: 2.4, borderRadius: 4, bgcolor: '#fff', border: '1px solid #e2e8f0' }}>
            <Typography sx={{ color: '#64748b', fontSize: '0.84rem' }}>Inactifs</Typography>
            <Typography sx={{ color: '#0f172a', fontSize: '1.9rem', fontWeight: 900, mt: 0.6 }}>
              {inactiveUsersCount}
            </Typography>
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <Box sx={{ p: 2.4, borderRadius: 4, bgcolor: '#fff', border: '1px solid #e2e8f0' }}>
            <Typography sx={{ color: '#64748b', fontSize: '0.84rem' }}>Administrateurs</Typography>
            <Typography sx={{ color: '#0f172a', fontSize: '1.9rem', fontWeight: 900, mt: 0.6 }}>
              {adminsCount}
            </Typography>
          </Box>
        </Grid>
      </Grid>

      {loading ? (
        <Box sx={{ minHeight: 260, display: 'grid', placeItems: 'center' }}>
          <CircularProgress />
        </Box>
      ) : pageError ? (
        <Alert severity="error" sx={{ borderRadius: 3 }}>
          {pageError}
        </Alert>
      ) : (
        <DataTable
          columns={columns}
          data={users}
          searchPlaceholder="Rechercher nom, username, telephone ou role..."
          searchFields={['nom_prenom', 'username', 'phone', 'role']}
          actions={(row) => {
            const isCurrentUser =
              currentUser?.id === row.id || currentUser?.username === row.username;

            return (
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                <Tooltip title="Afficher" arrow>
                  <IconButton
                    size="small"
                    onClick={() => handleOpenDetails(row)}
                    sx={{
                      color: '#64748b',
                      '&:hover': { color: '#2563eb', backgroundColor: '#eff6ff' },
                    }}
                  >
                    <VisibilityOutlined fontSize="small" />
                  </IconButton>
                </Tooltip>

                <Tooltip title="Modifier" arrow>
                  <IconButton
                    size="small"
                    onClick={() => handleOpenEdit(row)}
                    sx={{
                      color: '#64748b',
                      '&:hover': { color: '#2563eb', backgroundColor: '#eff6ff' },
                    }}
                  >
                    <EditOutlined fontSize="small" />
                  </IconButton>
                </Tooltip>

                <Tooltip
                  title={
                    isCurrentUser
                      ? 'Vous ne pouvez pas desactiver votre propre compte'
                      : row.status === false
                        ? 'Activer'
                        : 'Desactiver'
                  }
                  arrow
                >
                  <span>
                    <IconButton
                      size="small"
                      disabled={isCurrentUser}
                      onClick={() => openStatusModal(row)}
                      sx={{
                        color: row.status === false ? '#16a34a' : '#dc2626',
                        '&:hover': {
                          backgroundColor: row.status === false ? '#dcfce7' : '#fef2f2',
                        },
                      }}
                    >
                      <PowerSettingsNewRounded fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
              </Box>
            );
          }}
        />
      )}

      <UserFormDialog
        open={formOpen}
        mode={formMode}
        form={form}
        formErrors={formErrors}
        saving={saving}
        error={formError}
        onClose={() => {
          if (!saving) {
            setFormOpen(false);
            resetFormState();
          }
        }}
        onChange={handleChange}
        onSubmit={handleSubmit}
      />

      <UserDetailsDialog
        open={detailsOpen}
        user={selectedUser}
        onClose={() => {
          setDetailsOpen(false);
          setSelectedUser(null);
        }}
      />

      <ConfirmModal
        open={statusModal.open}
        onClose={() =>
          setStatusModal({
            open: false,
            user: null,
            loading: false,
            targetStatus: true,
          })
        }
        onConfirm={handleToggleStatus}
        title={statusModal.targetStatus ? 'Activer utilisateur' : 'Desactiver utilisateur'}
        message={
          statusModal.user
            ? `Voulez-vous ${statusModal.targetStatus ? 'activer' : 'desactiver'} ${statusModal.user.nom_prenom} ?`
            : ''
        }
        confirmLabel={statusModal.loading ? 'Traitement...' : statusModal.targetStatus ? 'Activer' : 'Desactiver'}
        cancelLabel="Annuler"
        severity={statusModal.targetStatus ? 'info' : 'warning'}
      />
    </Box>
  );
}

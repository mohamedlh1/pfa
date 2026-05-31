import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Box,
  Breadcrumbs,
  Divider,
  IconButton,
  Link,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  ChevronRightRounded,
  LogoutRounded,
  MenuRounded,
  NotificationsOutlined,
  PersonRounded,
  SettingsRounded,
  SpaceDashboardRounded,
  TuneRounded,
  ViewSidebarRounded,
} from '@mui/icons-material';
import useAppStore from '../../hooks/useAppStore';
import useAuthStore from '../../hooks/useAuthStore';
import { hasRole } from '../../utils/auth';

const routeNameMap = {
  '/': 'Tableau de bord',
  '/produits': 'Produits',
  '/produits/ajouter': 'Ajouter un produit',
  '/categories': 'Categories',
  '/bannieres': 'Bannieres',
  '/bannieres/ajouter': 'Ajouter une banniere',
  '/partenaires': 'Partenaires',
  '/partenaires/ajouter': 'Ajouter un partenaire',
  '/fournisseurs': 'Fournisseurs',
  '/fournisseurs/ajouter': 'Ajouter un fournisseur',
  '/receptions': 'Réceptions',
  '/receptions/ajouter': 'Ajouter une réception',
  '/ventes': 'Ventes',
  '/ventes/ajouter': 'Ajouter une vente',
  '/devis': 'Demandes de devis',
  '/clients': 'Clients',
  '/utilisateurs': 'Utilisateurs',
  '/pages': 'Pages du site',
  '/locaux': 'Locaux commerciaux',
  '/locaux/ajouter': 'Ajouter un local',
  '/parametres': 'Parametres',
};

const parentRouteMap = {
  '/produits': 'Produits',
  '/bannieres': 'Bannieres',
  '/partenaires': 'Partenaires',
  '/fournisseurs': 'Fournisseurs',
  '/receptions': 'Réceptions',
  '/ventes': 'Ventes',
  '/devis': 'Demandes de devis',
  '/clients': 'Clients',
  '/utilisateurs': 'Utilisateurs',
  '/pages': 'Pages du site',
  '/locaux': 'Locaux commerciaux',
};

const getUserDisplayName = (user) => user?.nom_prenom || user?.username || 'Admin';

const getUserInitials = (user) => {
  const label = getUserDisplayName(user).trim();
  if (!label) return 'AD';

  return label
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('')
    .slice(0, 2) || 'AD';
};

const getBreadcrumbItems = (pathname) => {
  const items = [];

  if (routeNameMap[pathname]) {
    if (pathname !== '/') {
      const basePath = `/${pathname.split('/').filter(Boolean)[0]}`;
      if (parentRouteMap[basePath] && basePath !== pathname) {
        items.push({ label: parentRouteMap[basePath], path: basePath });
      }
    }

    items.push({ label: routeNameMap[pathname], path: pathname });
    return items;
  }

  const segments = pathname.split('/').filter(Boolean);
  if (segments.length > 0) {
    const basePath = `/${segments[0]}`;
    if (parentRouteMap[basePath]) {
      items.push({ label: parentRouteMap[basePath], path: basePath });

      if (segments.length === 2) {
        items.push({ label: 'Detail', path: pathname });
      } else if (segments.length === 3 && segments[2] === 'modifier') {
        items.push({ label: 'Detail', path: `/${segments.slice(0, 2).join('/')}` });
        items.push({ label: 'Modifier', path: pathname });
      }
    }
  }

  return items;
};

const Topbar = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();
  const { sidebarOpen, toggleSidebar, toggleSidebarMobile } = useAppStore();
  const { user, logout } = useAuthStore();

  const [anchorEl, setAnchorEl] = useState(null);
  const [notifAnchorEl, setNotifAnchorEl] = useState(null);

  const breadcrumbItems = getBreadcrumbItems(location.pathname);
  const currentPage = breadcrumbItems[breadcrumbItems.length - 1]?.label || 'Dashboard';

  const handleLogout = async () => {
    setAnchorEl(null);
    await logout();
    navigate('/login');
  };

  const userInitials = getUserInitials(user);
  const userName = getUserDisplayName(user);
  const userEmail = user?.username || 'admin';

  return (
    <Box
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: (appTheme) => appTheme.zIndex.appBar,
        px: { xs: 2, sm: 3 },
        pt: { xs: 1.5, sm: 2 },
        pb: 1.25,
        backdropFilter: 'blur(18px)',
        background: 'linear-gradient(180deg, rgba(247,248,252,0.94) 0%, rgba(247,248,252,0.78) 100%)',
      }}
    >
      <Box
        sx={{
          minHeight: 74,
          px: { xs: 1.4, sm: 1.8 },
          py: 1.2,
          borderRadius: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          background: 'rgba(255,255,255,0.78)',
          border: '1px solid rgba(226, 232, 240, 0.92)',
          boxShadow: '0 18px 42px rgba(15, 23, 42, 0.08)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.4, minWidth: 0 }}>
          <Tooltip title={isMobile ? 'Menu' : sidebarOpen ? 'Fermer le menu' : 'Ouvrir le menu'} arrow>
            <IconButton
              onClick={isMobile ? toggleSidebarMobile : toggleSidebar}
              sx={{
                width: 44,
                height: 44,
                color: '#1e3a8a',
                background: 'linear-gradient(135deg, rgba(219,234,254,0.95), rgba(239,246,255,0.92))',
                border: '1px solid rgba(147, 197, 253, 0.40)',
                '&:hover': {
                  background: 'linear-gradient(135deg, rgba(191,219,254,1), rgba(219,234,254,1))',
                },
              }}
            >
              {isMobile ? <MenuRounded /> : <ViewSidebarRounded />}
            </IconButton>
          </Tooltip>

          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.4 }}>
              <SpaceDashboardRounded sx={{ fontSize: 18, color: '#2563eb' }} />
              <Typography
                sx={{
                  color: '#0f172a',
                  fontWeight: 800,
                  fontSize: { xs: '1rem', sm: '1.1rem' },
                  letterSpacing: '-0.03em',
                }}
              >
                {currentPage}
              </Typography>
            </Box>

            {!isMobile && breadcrumbItems.length > 0 && (
              <Breadcrumbs
                separator={<ChevronRightRounded sx={{ fontSize: 15, color: '#94a3b8' }} />}
                sx={{
                  '& .MuiBreadcrumbs-ol': {
                    flexWrap: 'nowrap',
                  },
                }}
              >
                {breadcrumbItems.map((item, index) => {
                  const isLast = index === breadcrumbItems.length - 1;

                  return isLast ? (
                    <Typography
                      key={item.path}
                      sx={{
                        color: '#475569',
                        fontSize: '0.83rem',
                        fontWeight: 700,
                      }}
                    >
                      {item.label}
                    </Typography>
                  ) : (
                    <Link
                      key={item.path}
                      underline="hover"
                      onClick={() => navigate(item.path)}
                      sx={{
                        cursor: 'pointer',
                        color: '#64748b',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        '&:hover': {
                          color: '#1d4ed8',
                        },
                      }}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </Breadcrumbs>
            )}
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
          <Tooltip title="Notifications" arrow>
            <IconButton
              onClick={(event) => setNotifAnchorEl(event.currentTarget)}
              sx={{
                width: 44,
                height: 44,
                color: '#475569',
                backgroundColor: 'rgba(248,250,252,0.9)',
                border: '1px solid rgba(226,232,240,0.85)',
                '&:hover': {
                  backgroundColor: '#eff6ff',
                  color: '#1d4ed8',
                },
              }}
            >
              <Badge
                badgeContent={3}
                sx={{
                  '& .MuiBadge-badge': {
                    minWidth: 18,
                    height: 18,
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                    color: '#fff',
                  },
                }}
              >
                <NotificationsOutlined sx={{ fontSize: 21 }} />
              </Badge>
            </IconButton>
          </Tooltip>

          <Box
            onClick={(event) => setAnchorEl(event.currentTarget)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.1,
              minWidth: 0,
              pl: { xs: 0.4, sm: 0.7 },
              pr: { xs: 0.7, sm: 1 },
              py: 0.6,
              borderRadius: 999,
              cursor: 'pointer',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.92), rgba(248,250,252,0.86))',
              border: '1px solid rgba(226,232,240,0.88)',
              transition: 'all 0.2s ease',
              '&:hover': {
                borderColor: 'rgba(147,197,253,0.62)',
                boxShadow: '0 10px 24px rgba(37, 99, 235, 0.10)',
              },
            }}
          >
            <Avatar
              sx={{
                width: 40,
                height: 40,
                fontSize: '0.82rem',
                fontWeight: 800,
                background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
                boxShadow: '0 10px 20px rgba(37, 99, 235, 0.18)',
              }}
            >
              {userInitials}
            </Avatar>

            {!isMobile && (
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    color: '#0f172a',
                    fontSize: '0.86rem',
                    fontWeight: 800,
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {userName}
                </Typography>
                <Typography
                  sx={{
                    color: '#64748b',
                    fontSize: '0.73rem',
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {hasRole(user, 'ADMIN') ? 'Administrateur' : 'Utilisateur'}
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </Box>

      <Menu
        anchorEl={notifAnchorEl}
        open={Boolean(notifAnchorEl)}
        onClose={() => setNotifAnchorEl(null)}
        PaperProps={{
          sx: {
            mt: 1.25,
            width: 320,
            borderRadius: 3,
            border: '1px solid rgba(226,232,240,0.88)',
            boxShadow: '0 26px 60px rgba(15, 23, 42, 0.14)',
            overflow: 'hidden',
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
          <Typography sx={{ fontWeight: 800, color: '#0f172a' }}>Notifications</Typography>
        </Box>
        <MenuItem onClick={() => setNotifAnchorEl(null)} sx={{ py: 1.45, px: 2 }}>
          <Box>
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
              Nouvelle demande de devis
            </Typography>
            <Typography sx={{ fontSize: '0.76rem', color: '#64748b' }}>
              Il y a 5 minutes
            </Typography>
          </Box>
        </MenuItem>
        <MenuItem onClick={() => setNotifAnchorEl(null)} sx={{ py: 1.45, px: 2 }}>
          <Box>
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
              Produit en rupture de stock
            </Typography>
            <Typography sx={{ fontSize: '0.76rem', color: '#64748b' }}>
              Il y a 1 heure
            </Typography>
          </Box>
        </MenuItem>
        <MenuItem onClick={() => setNotifAnchorEl(null)} sx={{ py: 1.45, px: 2 }}>
          <Box>
            <Typography sx={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a' }}>
              Nouveau client inscrit
            </Typography>
            <Typography sx={{ fontSize: '0.76rem', color: '#64748b' }}>
              Il y a 3 heures
            </Typography>
          </Box>
        </MenuItem>
      </Menu>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={() => setAnchorEl(null)}
        PaperProps={{
          sx: {
            mt: 1.25,
            minWidth: 230,
            borderRadius: 3,
            border: '1px solid rgba(226,232,240,0.88)',
            boxShadow: '0 26px 60px rgba(15, 23, 42, 0.14)',
            overflow: 'hidden',
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5, bgcolor: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
          <Typography sx={{ fontWeight: 800, color: '#0f172a' }}>{userName}</Typography>
          <Typography sx={{ fontSize: '0.78rem', color: '#64748b' }}>{userEmail}</Typography>
        </Box>

        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            navigate('/parametres');
          }}
          sx={{ py: 1.25, px: 2 }}
        >
          <ListItemIcon sx={{ minWidth: 34 }}>
            <PersonRounded sx={{ color: '#475569' }} />
          </ListItemIcon>
          <ListItemText primary="Mon profil" primaryTypographyProps={{ fontWeight: 600 }} />
        </MenuItem>

        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            navigate('/parametres');
          }}
          sx={{ py: 1.25, px: 2 }}
        >
          <ListItemIcon sx={{ minWidth: 34 }}>
            <SettingsRounded sx={{ color: '#475569' }} />
          </ListItemIcon>
          <ListItemText primary="Parametres" primaryTypographyProps={{ fontWeight: 600 }} />
        </MenuItem>

        <MenuItem
          onClick={() => {
            setAnchorEl(null);
            navigate('/parametres');
          }}
          sx={{ py: 1.25, px: 2 }}
        >
          <ListItemIcon sx={{ minWidth: 34 }}>
            <TuneRounded sx={{ color: '#475569' }} />
          </ListItemIcon>
          <ListItemText primary="Preferences" primaryTypographyProps={{ fontWeight: 600 }} />
        </MenuItem>

        <Divider />

        <MenuItem onClick={handleLogout} sx={{ py: 1.25, px: 2, color: '#dc2626' }}>
          <ListItemIcon sx={{ minWidth: 34 }}>
            <LogoutRounded sx={{ color: '#dc2626' }} />
          </ListItemIcon>
          <ListItemText primary="Deconnexion" primaryTypographyProps={{ fontWeight: 700 }} />
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default Topbar;

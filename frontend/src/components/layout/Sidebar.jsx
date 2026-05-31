import { useLocation, useNavigate } from "react-router-dom";
import {
  Avatar,
  Box,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  CategoryRounded,
  ChevronLeftRounded,
  ChevronRightRounded,
  DashboardRounded,
  DescriptionRounded,
  GroupsRounded,
  LogoutRounded,
  LocalShippingRounded,
  PeopleRounded,
  PersonSearchRounded,
  PointOfSaleRounded,
  ReceiptLongRounded,
  SettingsRounded,
  StorefrontRounded,
  ViewCarouselRounded,
  WebRounded,
} from "@mui/icons-material";
import useAppStore from "../../hooks/useAppStore";
import useAuthStore from "../../hooks/useAuthStore";

const DRAWER_WIDTH = 286;
const DRAWER_COLLAPSED_WIDTH = 0;

const getUserDisplayName = (user) =>
  user?.nom_prenom || user?.username || "Admin";

const getUserInitials = (user) => {
  const label = getUserDisplayName(user).trim();
  if (!label) return "AD";

  return (
    label
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("")
      .slice(0, 2) || "AD"
  );
};

const navItems = [
  { label: "Tableau de bord", icon: <DashboardRounded />, path: "/" },
  {
    label: "Journal des articles",
    icon: <StorefrontRounded />,
    path: "/produits",
  },
  {
    label: "Fournisseurs",
    icon: <LocalShippingRounded />,
    path: "/fournisseurs",
  },
  { label: "Réceptions", icon: <ReceiptLongRounded />, path: "/receptions" },
  { label: "Ventes", icon: <PointOfSaleRounded />, path: "/ventes" },
  { label: "Clients", icon: <PeopleRounded />, path: "/clients" },
  {
    label: "Utilisateurs",
    icon: <PersonSearchRounded />,
    path: "/utilisateurs",
  },
];

const SidebarContent = ({ isMobile, onCloseMobile }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { sidebarOpen, toggleSidebar } = useAppStore();
  const { user, logout } = useAuthStore();

  const handleNavClick = (path) => {
    navigate(path);
    if (isMobile) {
      onCloseMobile();
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const isActive = (path) => {
    if (path === "/") {
      return location.pathname === "/";
    }

    return location.pathname.startsWith(path);
  };

  const userInitials = getUserInitials(user);
  const userName = getUserDisplayName(user);
  const userEmail = user?.username || "admin";

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        width: sidebarOpen ? DRAWER_WIDTH : DRAWER_COLLAPSED_WIDTH,
        color: "#e2e8f0",
        background: `
          linear-gradient(180deg, rgba(8,15,28,0.98) 0%, rgba(12,24,46,0.98) 55%, rgba(9,17,33,0.99) 100%),
          radial-gradient(circle at top right, rgba(59,130,246,0.16), transparent 28%)
        `,
        borderRight: sidebarOpen
          ? "1px solid rgba(148, 163, 184, 0.10)"
          : "none",
        transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <Box
        sx={{
          position: "absolute",
          inset: "auto auto -40px -20px",
          width: 180,
          height: 180,
          borderRadius: "50%",
          background: "rgba(56, 189, 248, 0.10)",
          filter: "blur(22px)",
          pointerEvents: "none",
        }}
      />
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: sidebarOpen ? "space-between" : "center",
          gap: 1.25,
          px: sidebarOpen ? 2.25 : 1.2,
          py: 2.1,
          minHeight: 88,
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: sidebarOpen ? 1.2 : 0,
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              width: 50,
              height: 50,
              borderRadius: 3,
              display: "grid",
              placeItems: "center",
              background:
                "linear-gradient(135deg, rgba(37,99,235,0.18), rgba(15,23,42,0.82))",
              border: "1px solid rgba(148,163,184,0.14)",
              boxShadow: "0 14px 28px rgba(2, 6, 23, 0.28)",
              overflow: "hidden",
            }}
          >
            <Box
              component="img"
              src="/logo.png"
              alt="Logo"
              sx={{
                width: 34,
                height: 34,
                objectFit: "contain",
              }}
            />
          </Box>

          <Box
            sx={{
              opacity: sidebarOpen ? 1 : 0,
              transform: sidebarOpen ? "translateX(0)" : "translateX(-8px)",
              transition: "opacity 0.22s ease, transform 0.22s ease",
              overflow: "hidden",
              whiteSpace: "nowrap",
            }}
          >
            <Typography
              sx={{
                fontSize: "1rem",
                fontWeight: 800,
                color: "#f8fafc",
                letterSpacing: "-0.02em",
              }}
            >
              Dashboard
            </Typography>
            <Typography
              sx={{
                fontSize: "0.74rem",
                color: "rgba(191, 219, 254, 0.72)",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
              }}
            >
              Admin Panel
            </Typography>
          </Box>
        </Box>

        {!isMobile && (
          <IconButton
            onClick={toggleSidebar}
            sx={{
              width: 36,
              height: 36,
              color: "#cbd5e1",
              backgroundColor: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(148, 163, 184, 0.10)",
              "&:hover": {
                backgroundColor: "rgba(37,99,235,0.16)",
                color: "#ffffff",
              },
            }}
          >
            {sidebarOpen ? <ChevronLeftRounded /> : <ChevronRightRounded />}
          </IconButton>
        )}
      </Box>

      <List
        sx={{
          flex: 1,
          px: sidebarOpen ? 1.5 : 1,
          py: 1,
          overflowY: "auto",
          overflowX: "hidden",
          "&::-webkit-scrollbar": {
            width: 4,
          },
          "&::-webkit-scrollbar-thumb": {
            background: "rgba(148,163,184,0.22)",
            borderRadius: 999,
          },
        }}
      >
        {sidebarOpen && (
          <Typography
            sx={{
              px: 1.6,
              pb: 1.2,
              color: "rgba(191, 219, 254, 0.54)",
              fontSize: "0.7rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.18em",
            }}
          >
            Navigation
          </Typography>
        )}
        {navItems.map((item) => {
          const active = isActive(item.path);

          return (
            <Tooltip
              key={item.path}
              title={!sidebarOpen ? item.label : ""}
              placement="right"
              arrow
            >
              <ListItem disablePadding sx={{ mb: 0.75, display: "block" }}>
                <ListItemButton
                  onClick={() => handleNavClick(item.path)}
                  sx={{
                    position: "relative",
                    minHeight: 52,
                    px: sidebarOpen ? 1.35 : 0,
                    justifyContent: sidebarOpen ? "flex-start" : "center",
                    borderRadius: 3,
                    color: active ? "#ffffff" : "rgba(226, 232, 240, 0.68)",
                    background: active
                      ? "linear-gradient(135deg, rgba(37,99,235,0.85), rgba(29,78,216,0.48))"
                      : "transparent",
                    border: active
                      ? "1px solid rgba(147, 197, 253, 0.18)"
                      : "1px solid transparent",
                    boxShadow: active
                      ? "0 18px 30px rgba(37, 99, 235, 0.16)"
                      : "none",
                    transition: "all 0.22s ease",
                    "&:hover": {
                      background: active
                        ? "linear-gradient(135deg, rgba(37,99,235,0.92), rgba(29,78,216,0.56))"
                        : "rgba(255,255,255,0.05)",
                      color: "#ffffff",
                    },
                  }}
                >
                  {active && (
                    <Box
                      sx={{
                        position: "absolute",
                        left: sidebarOpen ? 10 : "50%",
                        top: "50%",
                        width: sidebarOpen ? 4 : 24,
                        height: sidebarOpen ? 26 : 4,
                        borderRadius: 999,
                        transform: sidebarOpen
                          ? "translateY(-50%)"
                          : "translate(-50%, 18px)",
                        background: "linear-gradient(180deg, #93c5fd, #dbeafe)",
                        boxShadow: "0 0 20px rgba(147, 197, 253, 0.55)",
                      }}
                    />
                  )}
                  <ListItemIcon
                    sx={{
                      minWidth: sidebarOpen ? 42 : "unset",
                      color: "inherit",
                      justifyContent: "center",
                      "& .MuiSvgIcon-root": {
                        fontSize: 22,
                      },
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>

                  <ListItemText
                    primary={item.label}
                    sx={{
                      opacity: sidebarOpen ? 1 : 0,
                      transform: sidebarOpen
                        ? "translateX(0)"
                        : "translateX(-8px)",
                      transition: "opacity 0.22s ease, transform 0.22s ease",
                      whiteSpace: "nowrap",
                      "& .MuiListItemText-primary": {
                        fontSize: "0.92rem",
                        fontWeight: active ? 700 : 500,
                        letterSpacing: "-0.01em",
                      },
                    }}
                  />
                </ListItemButton>
              </ListItem>
            </Tooltip>
          );
        })}
      </List>

      <Box
        sx={{
          p: sidebarOpen ? 1.5 : 1,
          borderTop: "1px solid rgba(148, 163, 184, 0.10)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: sidebarOpen ? "space-between" : "center",
            gap: 1,
            p: 1,
            borderRadius: 3,
            backgroundColor: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(148,163,184,0.08)",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: sidebarOpen ? 1.1 : 0,
            }}
          >
            <Avatar
              sx={{
                width: 40,
                height: 40,
                fontWeight: 800,
                background: "linear-gradient(135deg, #2563eb 0%, #1e40af 100%)",
                boxShadow: "0 10px 20px rgba(37, 99, 235, 0.20)",
              }}
            >
              {userInitials}
            </Avatar>

            <Box
              sx={{
                opacity: sidebarOpen ? 1 : 0,
                transform: sidebarOpen ? "translateX(0)" : "translateX(-8px)",
                transition: "opacity 0.22s ease, transform 0.22s ease",
                minWidth: 0,
                overflow: "hidden",
              }}
            >
              <Typography
                sx={{
                  color: "#f8fafc",
                  fontSize: "0.86rem",
                  fontWeight: 700,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {userName}
              </Typography>
              <Typography
                sx={{
                  color: "rgba(191, 219, 254, 0.62)",
                  fontSize: "0.72rem",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {userEmail}
              </Typography>
            </Box>
          </Box>

          <Tooltip title="Deconnexion" arrow>
            <IconButton
              onClick={handleLogout}
              size="small"
              sx={{
                color: "rgba(226,232,240,0.72)",
                "&:hover": {
                  color: "#ffffff",
                  backgroundColor: "rgba(239,68,68,0.18)",
                },
              }}
            >
              <LogoutRounded sx={{ fontSize: 19 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
};

const Sidebar = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { sidebarOpen, sidebarMobileOpen, closeSidebarMobile } = useAppStore();

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={sidebarMobileOpen}
        onClose={closeSidebarMobile}
        ModalProps={{ keepMounted: true }}
        sx={{
          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            background: "transparent",
            boxShadow: "none",
            border: "none",
          },
        }}
      >
        <SidebarContent isMobile onCloseMobile={closeSidebarMobile} />
      </Drawer>
    );
  }

  return (
    <Drawer
      variant="permanent"
      open
      sx={{
        width: sidebarOpen ? DRAWER_WIDTH : DRAWER_COLLAPSED_WIDTH,
        flexShrink: 0,
        transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        "& .MuiDrawer-paper": {
          width: sidebarOpen ? DRAWER_WIDTH : DRAWER_COLLAPSED_WIDTH,
          background: "transparent",
          boxShadow: "none",
          border: "none",
          overflowX: "hidden",
          transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          pointerEvents: sidebarOpen ? "auto" : "none",
        },
      }}
    >
      <SidebarContent isMobile={false} />
    </Drawer>
  );
};

export default Sidebar;

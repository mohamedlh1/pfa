import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AttachMoney,
  Business,
  Category,
  Group,
  Inventory,
  LocalShipping,
  People,
  ReceiptLong,
  ShoppingBag,
  Visibility,
  WarningAmber,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import {
  Alert,
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Grid,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import LoadingSpinner from "../../components/shared/LoadingSpinner";
import api, { endpoints } from "../../services/api";
import { formatCurrency, formatDate } from "../../utils/formatters";
import useAppStore from "../../hooks/useAppStore";

const StatCard = ({ title, value, icon: Icon, color, subtitle }) => {
  const gradientMap = {
    primary: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
    info: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)",
    success: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    secondary: "linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%)",
    warning: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
    light: "linear-gradient(135deg, #94a3b8 0%, #64748b 100%)",
    sales: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
    stock: "linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)",
    receptions: "linear-gradient(135deg, #84cc16 0%, #65a30d 100%)",
    suppliers: "linear-gradient(135deg, #ec4899 0%, #be185d 100%)",
    clients: "linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)",
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: 2.5,
        borderRadius: 4,
        height: "100%",
        border: "1px solid",
        borderColor: "divider",
        backdropFilter: "blur(12px)",
        backgroundColor: alpha("#ffffff", 0.7),
        transition: "all 0.2s ease",
        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 20px 40px rgba(15, 23, 42, 0.08)",
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
        <Avatar
          sx={{
            width: 48,
            height: 48,
            background: gradientMap[color] || gradientMap.primary,
            boxShadow: `0 8px 16px ${alpha("#000", 0.12)}`,
          }}
        >
          {Icon && <Icon sx={{ fontSize: 24, color: "#fff" }} />}
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant="body2"
            sx={{
              color: "text.secondary",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            {title}
          </Typography>
          <Typography
            variant="h5"
            sx={{ fontWeight: 800, mt: 0.5, color: "#0f172a" }}
          >
            {value}
          </Typography>
          {subtitle && (
            <Typography
              variant="caption"
              sx={{ color: "text.secondary", display: "block", mt: 0.3 }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
      </Box>
    </Paper>
  );
};

const emptyStats = {
  totalProduits: 0,
  articlesEnStock: 0,
  articlesEnRupture: 0,
  totalCategories: 0,
  totalClients: 0,
  totalFournisseurs: 0,
  totalUsers: 0,
  totalReceptions: 0,
  totalVentes: 0,
  chiffreAffaires: 0,
  recentVentes: [],
  lowStockArticles: [],
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const showSnackbar = useAppStore((state) => state.showSnackbar);
  const [statsData, setStatsData] = useState(emptyStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    const loadStats = async () => {
      try {
        setLoading(true);
        setError("");
        const response = await api.get(endpoints.dashboard.stats);
        if (mounted) {
          setStatsData({
            ...emptyStats,
            ...(response.data || {}),
            recentVentes: response.data?.recentVentes || [],
            lowStockArticles: response.data?.lowStockArticles || [],
          });
        }
      } catch (requestError) {
        if (mounted) {
          const message =
            requestError.response?.data?.message ||
            "Erreur lors du chargement du dashboard";
          setError(message);
          showSnackbar(message, "error");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadStats();
    return () => {
      mounted = false;
    };
  }, [showSnackbar]);

  const stats = useMemo(
    () => [
      {
        title: "Chiffre d'affaires",
        value: formatCurrency(statsData.chiffreAffaires),
        icon: AttachMoney,
        color: "sales",
        subtitle: "Ventes actives",
      },
      {
        title: "Ventes",
        value: statsData.totalVentes,
        icon: ShoppingBag,
        color: "primary",
        subtitle: "Documents actifs",
      },
      {
        title: "Réceptions",
        value: statsData.totalReceptions,
        icon: ReceiptLong,
        color: "receptions",
        subtitle: "Bons de réception actifs",
      },
      {
        title: "Articles actifs",
        value: statsData.totalProduits,
        icon: Inventory,
        color: "stock",
        subtitle: `${statsData.totalCategories} catégories`,
      },
      {
        title: "Articles en stock",
        value: statsData.articlesEnStock,
        icon: Visibility,
        color: "info",
        subtitle: "Quantité supérieure à zéro",
      },
      {
        title: "Articles en rupture",
        value: statsData.articlesEnRupture,
        icon: WarningAmber,
        color: "warning",
        subtitle: "Quantité égale à zéro",
      },
      {
        title: "Clients",
        value: statsData.totalClients,
        icon: People,
        color: "clients",
        subtitle: "Enregistrements clients",
      },
      {
        title: "Fournisseurs",
        value: statsData.totalFournisseurs,
        icon: Business,
        color: "suppliers",
        subtitle: "Comptes fournisseurs",
      },
      {
        title: "Utilisateurs actifs",
        value: statsData.totalUsers,
        icon: Group,
        color: "secondary",
        subtitle: "Comptes activés",
      },
    ],
    [statsData],
  );

  if (loading) {
    return (
      <Box sx={{ minHeight: "55vh", display: "grid", placeItems: "center" }}>
        <LoadingSpinner />
      </Box>
    );
  }

  return (
    <Box>
      <Box
        sx={{
          mb: 4,
          p: 3,
          borderRadius: 4,
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
          boxShadow: "0 24px 48px rgba(15, 23, 42, 0.18)",
          color: "#fff",
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          justifyContent="space-between"
          alignItems={{ xs: "flex-start", sm: "center" }}
        >
          <Box>
            <Chip
              label="Synchronisé avec le backend"
              sx={{
                mb: 1.5,
                color: "#dbeafe",
                backgroundColor: "rgba(255,255,255,0.10)",
                border: "1px solid rgba(255,255,255,0.12)",
                fontWeight: 800,
              }}
            />
            <Typography variant="h4" sx={{ fontWeight: 900 }}>
              Tableau de bord
            </Typography>
            <Typography sx={{ mt: 0.5, color: "rgba(255,255,255,0.72)" }}>
              Vue globale de votre activité commerciale en temps réel
            </Typography>
          </Box>

          <Paper
            elevation={0}
            sx={{
              px: 2,
              py: 1.2,
              borderRadius: 3,
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#fff",
            }}
          >
            <Typography sx={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.72)" }}>
              Revenus cumulés
            </Typography>
            <Typography sx={{ fontWeight: 900, fontSize: "1.35rem" }}>
              {formatCurrency(statsData.chiffreAffaires)}
            </Typography>
          </Paper>
        </Stack>
      </Box>

      {error && (
        <Alert severity="warning" sx={{ mb: 3, borderRadius: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat) => (
          <Grid item xs={12} sm={6} md={4} key={stat.title}>
            <StatCard {...stat} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={7}>
          <Card
            elevation={0}
            sx={{
              borderRadius: 4,
              border: "1px solid",
              borderColor: "divider",
              height: "100%",
              backdropFilter: "blur(8px)",
              backgroundColor: alpha("#fff", 0.8),
            }}
          >
            <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 3,
                }}
              >
                <Box>
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 700, fontSize: "1rem" }}
                  >
                    Dernières ventes
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Les 5 ventes les plus récentes
                  </Typography>
                </Box>
                <Chip
                  label="Voir tout"
                  size="small"
                  onClick={() => navigate("/ventes")}
                  sx={{
                    cursor: "pointer",
                    fontWeight: 600,
                    bgcolor: "#edf2f7",
                    color: "#1e3a5f",
                    "&:hover": { bgcolor: "#e2e8f0" },
                  }}
                />
              </Box>

              <TableContainer
                component={Paper}
                elevation={0}
                sx={{ borderRadius: 3 }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#f8fafc" }}>
                      <TableCell sx={{ fontWeight: 700 }}>Vente</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Client</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Lignes</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        Total TTC
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {statsData.recentVentes.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          align="center"
                          sx={{ py: 5, color: "text.secondary" }}
                        >
                          Aucune vente pour le moment
                        </TableCell>
                      </TableRow>
                    ) : (
                      statsData.recentVentes.map((vente) => (
                        <TableRow
                          key={vente.id}
                          hover
                          onClick={() => navigate(`/ventes/${vente.id}`)}
                          sx={{
                            cursor: "pointer",
                            "&:last-child td": { borderBottom: 0 },
                          }}
                        >
                          <TableCell sx={{ fontWeight: 700, color: "primary.main" }}>
                            #{vente.id}
                          </TableCell>
                          <TableCell>{vente.client || "-"}</TableCell>
                          <TableCell>{formatDate(vente.date)}</TableCell>
                          <TableCell>
                            <Chip
                              label={`${vente.lignes} ligne(s)`}
                              size="small"
                              sx={{
                                fontWeight: 700,
                                backgroundColor: "rgba(37,99,235,0.10)",
                                color: "#2563eb",
                              }}
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                            {formatCurrency(vente.total_ttc)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={5}>
          <Card
            elevation={0}
            sx={{
              borderRadius: 4,
              border: "1px solid",
              borderColor: "divider",
              height: "100%",
              backdropFilter: "blur(8px)",
              backgroundColor: alpha("#fff", 0.8),
            }}
          >
            <CardContent sx={{ p: 3, "&:last-child": { pb: 3 } }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 3,
                }}
              >
                <Box>
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 700, fontSize: "1rem" }}
                  >
                    Articles en stock faible
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Articles triés par quantité croissante
                  </Typography>
                </Box>
                <Chip
                  label="Voir tout"
                  size="small"
                  onClick={() => navigate("/produits")}
                  sx={{
                    cursor: "pointer",
                    fontWeight: 600,
                    bgcolor: "#edf2f7",
                    color: "#1e3a5f",
                    "&:hover": { bgcolor: "#e2e8f0" },
                  }}
                />
              </Box>

              <TableContainer
                component={Paper}
                elevation={0}
                sx={{ borderRadius: 3 }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#f8fafc" }}>
                      <TableCell sx={{ fontWeight: 700 }}>Article</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Catégorie</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Stock</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>
                        Prix HT
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {statsData.lowStockArticles.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={4}
                          align="center"
                          sx={{ py: 5, color: "text.secondary" }}
                        >
                          Aucun article à afficher
                        </TableCell>
                      </TableRow>
                    ) : (
                      statsData.lowStockArticles.map((article) => (
                        <TableRow
                          key={article.id}
                          hover
                          onClick={() => navigate(`/produits/${article.id}`)}
                          sx={{
                            cursor: "pointer",
                            "&:last-child td": { borderBottom: 0 },
                          }}
                        >
                          <TableCell sx={{ fontWeight: 700, color: "#0f172a" }}>
                            {article.designation}
                          </TableCell>
                          <TableCell>{article.categorie || "-"}</TableCell>
                          <TableCell>
                            <Chip
                              label={article.qte}
                              size="small"
                              sx={{
                                fontWeight: 700,
                                backgroundColor:
                                  Number(article.qte || 0) <= 0
                                    ? "rgba(239,68,68,0.12)"
                                    : "rgba(245,158,11,0.12)",
                                color:
                                  Number(article.qte || 0) <= 0
                                    ? "#dc2626"
                                    : "#d97706",
                              }}
                            />
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700 }}>
                            {formatCurrency(article.prix_ht)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

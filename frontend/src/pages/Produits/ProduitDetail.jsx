import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowBack,
  AttachMoneyRounded,
  CategoryRounded,
  Edit,
  Inventory2Outlined,
  Inventory2Rounded,
  LocalOfferOutlined,
  SellOutlined,
  VerifiedOutlined,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material";
import {
  LoadingSpinner,
  PageHeader,
  StatusBadge,
} from "../../components/shared";
import api, { endpoints } from "../../services/api";
import { formatCurrency } from "../../utils/formatters";
import useAppStore from "../../hooks/useAppStore";
import {
  buildCategoryTree,
  flattenCategoryTree,
} from "../../utils/categoryTree";

const surfaceStyles = {
  borderRadius: "24px",
  border: "1px solid rgba(148, 163, 184, 0.16)",
  background: "#ffffff",
  boxShadow: "0 10px 40px -10px rgba(15,23,42,0.04)",
};

// Composant utilitaire pour afficher une donnée sous forme de bloc moderne
const DataBlock = ({ label, value, highlight = false }) => (
  <Box
    sx={{
      p: 2,
      borderRadius: "16px",
      backgroundColor: highlight
        ? "rgba(29, 78, 216, 0.04)"
        : "rgba(248, 250, 252, 0.8)",
      border: highlight
        ? "1px solid rgba(29, 78, 216, 0.1)"
        : "1px solid rgba(241, 245, 249, 1)",
    }}
  >
    <Typography
      sx={{
        color: "text.secondary",
        fontSize: "0.85rem",
        fontWeight: 600,
        mb: 0.5,
      }}
    >
      {label}
    </Typography>
    <Typography
      sx={{
        color: highlight ? "#1d4ed8" : "text.primary",
        fontWeight: highlight ? 800 : 700,
        fontSize: "1.05rem",
      }}
    >
      {value}
    </Typography>
  </Box>
);

function InfoRow({ label, value, children }) {
  return (
    <Stack
      direction="row"
      spacing={2}
      justifyContent="space-between"
      alignItems="flex-start"
      sx={{ py: 1.5 }}
    >
      <Typography sx={{ color: "text.secondary", fontWeight: 600 }}>
        {label}
      </Typography>
      <Box sx={{ textAlign: "right" }}>
        {children || (
          <Typography sx={{ fontWeight: 700, color: "text.primary" }}>
            {value ?? "-"}
          </Typography>
        )}
      </Box>
    </Stack>
  );
}

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

export default function ProduitDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const showSnackbar = useAppStore((state) => state.showSnackbar);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);

        const [categoriesResponse, productResponse] = await Promise.all([
          api.get(endpoints.categories.list),
          api.get(endpoints.produits.detail(id)),
        ]);

        const flatCategories = flattenCategoryTree(
          buildCategoryTree(categoriesResponse.data || []),
        );
        const data = productResponse.data || {};
        const category = flatCategories.find(
          (item) => item.id === Number(data.categorieId),
        );

        setProduct({
          ...data,
          categorieNom: category?.label || `Categorie #${data.categorieId}`,
          categorieChemin: category?.path || category?.label,
          prix_ht: data.prix_ht ?? 0,
          tva: data.tva ?? 0,
          marge: data.marge ?? 0,
          remise: data.remise ?? 0,
          prix_ttc: data.prix_ttc ?? 0,
          qte: data.qte ?? 0,
          status: data.status !== false,
          disponible: Number(data.qte ?? 0) > 0,
        });
      } catch (error) {
        showSnackbar(getErrorMessage(error, "Produit introuvable."), "error");
        navigate("/produits");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, navigate, showSnackbar]);

  const highlights = useMemo(() => {
    if (!product) return [];

    return [
      {
        label: "Prix HT",
        value: formatCurrency(product.prix_ht),
        icon: <SellOutlined />,
        accent: "#1d4ed8",
      },
      {
        label: "Prix TTC",
        value: formatCurrency(product.prix_ttc),
        icon: <LocalOfferOutlined />,
        accent: "#0f766e",
      },
      {
        label: "Stock",
        value: `${product.qte} unites`,
        icon: <Inventory2Outlined />,
        accent: Number(product.qte) <= 5 ? "#dc2626" : "#15803d",
      },
      {
        label: "Statut",
        value: product.status ? "Actif" : "Inactif",
        icon: <VerifiedOutlined />,
        accent: product.status ? "#15803d" : "#b91c1c",
      },
    ];
  }, [product]);

  if (loading) {
    return <LoadingSpinner message="Chargement du produit..." />;
  }

  if (!product) {
    return null;
  }
  return (
    <Box>
      <PageHeader
        title={product.designation}
        subtitle={`Catégorie : ${product.categorieChemin || product.categorieNom}`}
      >
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            startIcon={<ArrowBack />}
            onClick={() => navigate("/produits")}
            sx={{
              borderRadius: "14px",
              fontWeight: 700,
              textTransform: "none",
              borderColor: "rgba(148, 163, 184, 0.45)",
              color: "text.secondary",
              px: 2.5,
              height: 48,
              "&:hover": {
                borderColor: "text.primary",
                backgroundColor: "transparent",
              },
            }}
          >
            Retour
          </Button>
          <Button
            variant="contained"
            startIcon={<Edit />}
            onClick={() => navigate(`/produits/${product.id}/modifier`)}
            disableElevation
            sx={{
              borderRadius: "14px",
              px: 3,
              height: 48,
              fontWeight: 700,
              textTransform: "none",
              background: "linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)",
              boxShadow: "0 12px 24px -8px rgba(37, 99, 235, 0.4)",
              "&:hover": {
                boxShadow: "0 16px 32px -8px rgba(37, 99, 235, 0.5)",
              },
            }}
          >
            Modifier l'article
          </Button>
        </Stack>
      </PageHeader>

      {/* Hero Card : Mise en valeur du statut et du titre */}
      <Card
        elevation={0}
        sx={{
          mb: 4,
          borderRadius: "28px",
          overflow: "hidden",
          background:
            "linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #1d4ed8 100%)",
          color: "common.white",
          boxShadow: "0 20px 48px -12px rgba(15,23,42,0.25)",
          position: "relative",
        }}
      >
        {/* Effet visuel en arrière-plan */}
        <Box
          sx={{
            position: "absolute",
            top: -100,
            right: -100,
            width: 300,
            height: 300,
            background:
              "radial-gradient(circle, rgba(56,189,248,0.2) 0%, rgba(0,0,0,0) 70%)",
            borderRadius: "50%",
          }}
        />

        <CardContent
          sx={{ p: { xs: 3, md: 5 }, position: "relative", zIndex: 1 }}
        >
          <Stack spacing={2.5}>
            <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
              <StatusBadge statut={product.status ? "actif" : "inactif"} />
              <Chip
                icon={
                  <CategoryRounded
                    sx={{ color: "rgba(255,255,255,0.7) !important" }}
                    fontSize="small"
                  />
                }
                label={product.categorieChemin || product.categorieNom}
                sx={{
                  borderRadius: "12px",
                  backgroundColor: "rgba(255,255,255,0.1)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  color: "common.white",
                  fontWeight: 600,
                }}
              />
              <Chip
                icon={
                  <Inventory2Rounded
                    sx={{
                      color: product.disponible
                        ? "#10b981 !important"
                        : "#ef4444 !important",
                    }}
                    fontSize="small"
                  />
                }
                label={product.disponible ? "En stock" : "Rupture de stock"}
                sx={{
                  borderRadius: "12px",
                  backgroundColor: product.disponible
                    ? "rgba(16, 185, 129, 0.15)"
                    : "rgba(239, 68, 68, 0.15)",
                  border: `1px solid ${product.disponible ? "rgba(16, 185, 129, 0.3)" : "rgba(239, 68, 68, 0.3)"}`,
                  color: "common.white",
                  fontWeight: 600,
                }}
              />
            </Stack>
            <Typography
              variant="h3"
              sx={{
                fontWeight: 800,
                maxWidth: 800,
                lineHeight: 1.2,
                letterSpacing: "-0.02em",
              }}
            >
              {product.designation}
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Colonne Principale */}
        <Grid item xs={12} lg={8}>
          <Stack spacing={3}>
            {/* Section 1 : Informations Générales */}
            <Card elevation={0} sx={surfaceStyles}>
              <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    color: "#0f172a",
                    mb: 3,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  Informations générales
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <DataBlock
                      label="Désignation complète"
                      value={product.designation}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <DataBlock
                      label="Catégorie"
                      value={product.categorieChemin || product.categorieNom}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <DataBlock
                      label="Statut catalogue"
                      value={
                        product.status ? "Actif (Visible)" : "Inactif (Masqué)"
                      }
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <DataBlock
                      label="Quantité en inventaire"
                      value={`${product.qte} unité(s)`}
                      highlight={product.qte <= 5}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Section 2 : Tarification */}
            <Card elevation={0} sx={surfaceStyles}>
              <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    color: "#0f172a",
                    mb: 3,
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <AttachMoneyRounded sx={{ color: "#10b981" }} /> Tarification
                  et Marges
                </Typography>

                <Grid container spacing={2}>
                  <Grid item xs={12} sm={4}>
                    <DataBlock
                      label="Prix de base (HT)"
                      value={formatCurrency(product.prix_ht)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <DataBlock
                      label="TVA appliquée"
                      value={`${product.tva ?? 0} %`}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <DataBlock
                      label="Remise actuelle"
                      value={formatCurrency(product.remise)}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Divider sx={{ my: 1, borderStyle: "dashed" }} />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <DataBlock
                      label="Marge commerciale"
                      value={formatCurrency(product.marge)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <DataBlock
                      label="Prix final (TTC)"
                      value={formatCurrency(product.prix_ttc)}
                      highlight
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        {/* Colonne Latérale : KPI / Highlights */}
        <Grid item xs={12} lg={4}>
          <Stack
            spacing={2.5}
            sx={{ position: { lg: "sticky" }, top: { lg: 24 } }}
          >
            {highlights.map((item, index) => (
              <Card
                key={item.label || index}
                elevation={0}
                sx={{
                  ...surfaceStyles,
                  transition: "transform 0.2s, box-shadow 0.2s",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "0 12px 32px -8px rgba(15,23,42,0.08)",
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    spacing={2}
                  >
                    <Box>
                      <Typography
                        sx={{
                          color: "text.secondary",
                          fontSize: "0.85rem",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                          mb: 0.5,
                        }}
                      >
                        {item.label}
                      </Typography>
                      <Typography
                        variant="h5"
                        sx={{ fontWeight: 900, color: "#0f172a" }}
                      >
                        {item.value}
                      </Typography>
                    </Box>
                    <Box
                      sx={{
                        width: 56,
                        height: 56,
                        borderRadius: "16px",
                        display: "grid",
                        placeItems: "center",
                        backgroundColor: `${item.accent}15`, // Transparence dynamique basée sur la couleur hex
                        color: item.accent,
                        boxShadow: `inset 0 0 0 1px ${item.accent}30`,
                      }}
                    >
                      {item.icon}
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}

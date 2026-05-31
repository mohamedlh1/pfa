import React, {
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  AddRounded,
  CategoryRounded,
  DeleteOutlineRounded,
  EditRounded,
  FilterListRounded,
  Inventory2Outlined,
  LocalOfferOutlined,
  RefreshRounded,
  SearchRounded,
  VisibilityRounded,
  WidgetsRounded,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import {
  Autocomplete,
  Avatar,
  Box,
  Button,
  Chip,
  InputAdornment,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  IconButton,
} from "@mui/material";
import {
  ConfirmModal,
  EmptyState,
  LoadingSpinner,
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
  borderRadius: "28px",
  border: "1px solid rgba(148, 163, 184, 0.16)",
  boxShadow: "0 24px 60px rgba(15, 23, 42, 0.08)",
  background:
    "linear-gradient(180deg, rgba(255,255,255,0.98), rgba(248,250,252,0.96))",
};

const AVAILABILITY_OPTIONS = [
  { value: "all", label: "Tous les articles" },
  { value: "available", label: "En stock" },
];

const normalizeArticle = (article) => ({
  ...article,
  id: article.id,
  designation: article.designation || "",
  prix_ht: article.prix_ht ?? 0,
  tva: article.tva ?? 0,
  marge: article.marge ?? 0,
  remise: article.remise ?? 0,
  prix_ttc: article.prix_ttc ?? 0,
  qte: article.qte ?? 0,
  categorie: article.categorie || "",
  status: article.status !== false,
  available: Number(article.qte ?? 0) > 0,
});

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const SummaryCard = ({ title, value, subtitle, icon, accent }) => (
  <Paper elevation={0} sx={{ ...surfaceStyles, p: 2.25 }}>
    <Stack direction="row" justifyContent="space-between" spacing={2}>
      <Box>
        <Typography sx={{ color: "#64748b", fontSize: "0.9rem" }}>
          {title}
        </Typography>
        <Typography
          variant="h4"
          sx={{ fontWeight: 900, color: "#0f172a", mt: 0.5 }}
        >
          {value}
        </Typography>
        <Typography sx={{ color: "#94a3b8", fontSize: "0.82rem", mt: 0.4 }}>
          {subtitle}
        </Typography>
      </Box>
      <Box
        sx={{
          width: 54,
          height: 54,
          borderRadius: "18px",
          display: "grid",
          placeItems: "center",
          backgroundColor: alpha(accent, 0.12),
          color: accent,
          border: `1px solid ${alpha(accent, 0.16)}`,
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
    </Stack>
  </Paper>
);

export default function ProduitsList() {
  const navigate = useNavigate();
  const showSnackbar = useAppStore((state) => state.showSnackbar);
  const [productsPage, setProductsPage] = useState({
    content: [],
    number: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");
  const [categoryFilterId, setCategoryFilterId] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    product: null,
  });
  const hasLoadedProductsRef = useRef(false);

  const deferredSearch = useDeferredValue(search.trim());

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get(endpoints.categories.list);
        const categoriesTree = response.data || [];
        setCategories(flattenCategoryTree(categoriesTree));
      } catch (error) {
        showSnackbar(
          getErrorMessage(error, "Impossible de charger les categories."),
          "error",
        );
      }
    };

    fetchCategories();
  }, [showSnackbar]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        if (hasLoadedProductsRef.current) {
          setTableLoading(true);
        } else {
          setLoading(true);
        }
        const response = await api.get(endpoints.produits.list, {
          params: {
            page,
            size: rowsPerPage,
            search: deferredSearch ? `%${deferredSearch}%` : undefined,
            available: availabilityFilter === "available" ? "av" : undefined,
            categorieId: categoryFilterId || undefined,
          },
        });

        const payload = response.data || {};
        setProductsPage({
          content: (payload.content || []).map(normalizeArticle),
          number: payload.number || 0,
          size: payload.size || rowsPerPage,
          totalElements: payload.totalElements || 0,
          totalPages: payload.totalPages || 0,
        });
        hasLoadedProductsRef.current = true;
      } catch (error) {
        showSnackbar(
          getErrorMessage(error, "Impossible de charger les produits."),
          "error",
        );
      } finally {
        setLoading(false);
        setTableLoading(false);
      }
    };

    fetchProducts();
  }, [
    page,
    rowsPerPage,
    deferredSearch,
    availabilityFilter,
    categoryFilterId,
    reloadKey,
    showSnackbar,
  ]);

  const categoryTree = useMemo(
    () => buildCategoryTree(categories),
    [categories],
  );
  const flatCategories = useMemo(
    () => flattenCategoryTree(categoryTree),
    [categoryTree],
  );

  const selectedCategory = useMemo(
    () => flatCategories.find((item) => item.id === categoryFilterId) || null,
    [flatCategories, categoryFilterId],
  );

  const products = productsPage.content;
  const availableOnPage = products.filter(
    (product) => product.available,
  ).length;
  const lowStockOnPage = products.filter(
    (product) => Number(product.qte) <= 5,
  ).length;

  const summaryCards = [
    {
      title: "Articles trouves",
      value: productsPage.totalElements,
      subtitle: "Resultats renvoyes par le backend",
      icon: <Inventory2Outlined />,
      accent: "#2563eb",
    },
    {
      title: "Dans cette page",
      value: products.length,
      subtitle: `Page ${productsPage.number + 1} sur ${Math.max(productsPage.totalPages, 1)}`,
      icon: <WidgetsRounded />,
      accent: "#0f766e",
    },
    {
      title: "En stock",
      value: availableOnPage,
      subtitle: "Articles avec quantite disponible",
      icon: <LocalOfferOutlined />,
      accent: "#16a34a",
    },
    {
      title: "Stock faible",
      value: lowStockOnPage,
      subtitle: "Qte inferieure ou egale a 5",
      icon: <CategoryRounded />,
      accent: "#d97706",
    },
  ];

  const handleResetFilters = () => {
    setSearch("");
    setAvailabilityFilter("all");
    setCategoryFilterId(null);
    setPage(0);
  };

  const handleDelete = async () => {
    if (!deleteModal.product) {
      return;
    }

    try {
      await api.put(endpoints.produits.desactivate(deleteModal.product.id));
      showSnackbar(
        `Produit "${deleteModal.product.designation}" desactive avec succes.`,
        "success",
      );

      if (products.length === 1 && page > 0) {
        setPage(page - 1);
      }

      setReloadKey((previous) => previous + 1);
    } catch (error) {
      showSnackbar(
        getErrorMessage(error, "Impossible de supprimer le produit."),
        "error",
      );
    } finally {
      setDeleteModal({ open: false, product: null });
    }
  };

  if (loading && !hasLoadedProductsRef.current) {
    return <LoadingSpinner message="Chargement du catalogue produits..." />;
  }

  return (
    <Box sx={{ minHeight: "100%" }}>
      <Paper
        elevation={0}
        sx={{
          mb: 3,
          p: { xs: 2.5, md: 3.5 },
          borderRadius: "32px",
          overflow: "hidden",
          position: "relative",
          color: "#e2e8f0",
          border: "1px solid rgba(15,23,42,0.08)",
          background:
            "linear-gradient(135deg, rgba(15,23,42,0.98) 0%, rgba(30,41,59,0.96) 48%, rgba(14,165,233,0.84) 100%)",
          boxShadow: "0 22px 60px rgba(15,23,42,0.16)",
        }}
      >
        <Box
          sx={{
            position: "absolute",
            right: { xs: -90, md: -10 },
            top: -70,
            width: 280,
            height: 280,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.08)",
            filter: "blur(10px)",
          }}
        />

        <Box
          sx={{
            position: "relative",
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "minmax(0, 1fr) auto" },
            columnGap: 4,
            rowGap: 2.25,
            alignItems: "start",
          }}
        >
          <Box sx={{ maxWidth: 820 }}>
            <Chip
              label="Gestion du catalogue"
              sx={{
                mb: 1.6,
                color: "#dbeafe",
                backgroundColor: "rgba(255,255,255,0.10)",
                border: "1px solid rgba(255,255,255,0.12)",
                fontWeight: 800,
              }}
            />
            <Typography
              variant="h4"
              sx={{ fontWeight: 900, letterSpacing: "-0.04em" }}
            >
              Articles
            </Typography>
          </Box>

          <Box
            sx={{
              justifySelf: { xs: "stretch", lg: "end" },
              width: { xs: "100%", sm: "auto" },
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <Button
              variant="contained"
              startIcon={<AddRounded />}
              onClick={() => navigate("/produits/ajouter")}
              sx={{
                alignSelf: { xs: "stretch", lg: "center" },
                borderRadius: "16px",
                textTransform: "none",
                fontWeight: 800,
                px: 2.75,
                py: 1.2,
                color: "#0f172a",
                bgcolor: "#ffffff",
                "&:hover": { bgcolor: "#e2e8f0" },
              }}
            >
              Nouvel article
            </Button>
          </Box>
        </Box>
      </Paper>

      <Paper
        elevation={0}
        sx={{ ...surfaceStyles, p: { xs: 2, md: 2.5 }, mb: 3 }}
      >
        <Stack spacing={2}>
          <Box display="flex" alignItems="center" gap={1}>
            <FilterListRounded sx={{ color: "#0f172a" }} />
            <Typography fontWeight={800} sx={{ color: "#0f172a" }}>
              Recherche et filtres
            </Typography>
          </Box>

          <Stack
            direction={{ xs: "column", xl: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", xl: "center" }}
          >
            <TextField
              fullWidth
              value={search}
              placeholder="Rechercher par designation"
              onChange={(event) => {
                const nextValue = event.target.value;
                startTransition(() => {
                  setSearch(nextValue);
                  setPage(0);
                });
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchRounded />
                  </InputAdornment>
                ),
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "16px",
                  backgroundColor: "#ffffff",
                },
              }}
            />

            <Autocomplete
              options={flatCategories}
              value={selectedCategory}
              onChange={(_event, value) => {
                setCategoryFilterId(value?.id || null);
                setPage(0);
              }}
              getOptionLabel={(option) => option.path}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              sx={{ minWidth: { xs: "100%", xl: 360 } }}
              renderOption={(props, option) => {
                const { key, ...restProps } = props;
                return (
                  <li key={option.id} {...restProps}>
                    {option.path}
                  </li>
                );
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Categorie"
                  placeholder="Toutes les categories"
                />
              )}
            />

            <Autocomplete
              options={AVAILABILITY_OPTIONS}
              value={
                AVAILABILITY_OPTIONS.find(
                  (option) => option.value === availabilityFilter,
                ) || AVAILABILITY_OPTIONS[0]
              }
              onChange={(_event, value) => {
                setAvailabilityFilter(value?.value || "all");
                setPage(0);
              }}
              disableClearable
              sx={{ minWidth: { xs: "100%", xl: 220 } }}
              renderInput={(params) => (
                <TextField {...params} label="Disponibilite" />
              )}
            />
          </Stack>
        </Stack>
      </Paper>

      <Paper
        elevation={0}
        sx={{ ...surfaceStyles, overflow: "hidden", position: "relative" }}
      >
        {tableLoading && (
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              zIndex: 2,
              backgroundColor: "rgba(255,255,255,0.58)",
              backdropFilter: "blur(3px)",
              display: "grid",
              placeItems: "center",
            }}
          >
            <LoadingSpinner message="Mise a jour du tableau..." />
          </Box>
        )}
        <Stack spacing={0} sx={{ opacity: tableLoading ? 0.55 : 1 }}>
          <Box
            sx={{
              p: { xs: 2, md: 2.5 },
              borderBottom: "1px solid rgba(226,232,240,0.84)",
            }}
          >
            <Stack
              direction={{ xs: "column", md: "row" }}
              spacing={1.5}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", md: "center" }}
            >
              <Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 900, color: "#0f172a" }}
                >
                  Catalogue articles
                </Typography>
              </Box>
            </Stack>
          </Box>

          {products.length === 0 ? (
            <EmptyState
              title="Aucun article"
              description="Aucun article ne correspond aux filtres actifs."
              actionLabel="Ajouter un article"
              onAction={() => navigate("/produits/ajouter")}
            />
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell
                        sx={{
                          color: "text.secondary",
                          fontSize: "0.78rem",
                          textTransform: "uppercase",
                          fontWeight: 700,
                        }}
                      >
                        Article
                      </TableCell>
                      <TableCell
                        sx={{
                          color: "text.secondary",
                          fontSize: "0.78rem",
                          textTransform: "uppercase",
                          fontWeight: 700,
                        }}
                      >
                        Categorie
                      </TableCell>
                      <TableCell
                        sx={{
                          color: "text.secondary",
                          fontSize: "0.78rem",
                          textTransform: "uppercase",
                          fontWeight: 700,
                        }}
                      >
                        Prix HT
                      </TableCell>
                      <TableCell
                        sx={{
                          color: "text.secondary",
                          fontSize: "0.78rem",
                          textTransform: "uppercase",
                          fontWeight: 700,
                        }}
                      >
                        Prix TTC
                      </TableCell>
                      <TableCell
                        sx={{
                          color: "text.secondary",
                          fontSize: "0.78rem",
                          textTransform: "uppercase",
                          fontWeight: 700,
                        }}
                      >
                        Stock
                      </TableCell>
                      <TableCell
                        sx={{
                          color: "text.secondary",
                          fontSize: "0.78rem",
                          textTransform: "uppercase",
                          fontWeight: 700,
                        }}
                      >
                        Statut
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{
                          width: 170,
                          color: "text.secondary",
                          fontSize: "0.78rem",
                          textTransform: "uppercase",
                          fontWeight: 700,
                        }}
                      >
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow
                        key={product.id}
                        hover
                        sx={{
                          "& td": {
                            py: 2,
                            borderBottom: "1px solid rgba(226,232,240,0.8)",
                          },
                        }}
                      >
                        <TableCell>
                          <Stack
                            direction="row"
                            spacing={1.5}
                            alignItems="center"
                          >
                            {/* <Avatar
                              variant="rounded"
                              sx={{
                                width: 56,
                                height: 56,
                                borderRadius: "18px",
                                bgcolor: "rgba(29, 78, 216, 0.14)",
                                color: "#1d4ed8",
                                fontWeight: 800,
                                boxShadow: "0 14px 28px rgba(15, 23, 42, 0.08)",
                              }}
                            >
                              {product.designation?.[0]}
                            </Avatar> */}

                            {/* <TableCell>
                              <Typography
                                sx={{ fontWeight: 800, color: "#0f172a" }}
                              >
                                {product.designation}
                              </Typography>
                            </TableCell> */}

                            <Box>
                              <Typography
                                sx={{ fontWeight: 800, color: "#0f172a" }}
                              >
                                {product.designation}
                              </Typography>
                              <Typography
                                sx={{
                                  color: "#64748b",
                                  fontSize: "0.82rem",
                                }}
                              >
                                TVA {product.tva ?? 0}% | Marge{" "}
                                {formatCurrency(product.marge)}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>
                          <Typography
                            sx={{ color: "#334155", fontWeight: 700 }}
                          >
                            {product.categorie}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            sx={{ fontWeight: 800, color: "#0f172a" }}
                          >
                            {formatCurrency(product.prix_ht)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography
                            sx={{ fontWeight: 800, color: "#0f172a" }}
                          >
                            {formatCurrency(product.prix_ttc)}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={`${product.qte} unites`}
                            sx={{
                              borderRadius: 999,
                              fontWeight: 700,
                              backgroundColor:
                                Number(product.qte) <= 5
                                  ? "rgba(220, 38, 38, 0.10)"
                                  : "rgba(22, 163, 74, 0.10)",
                              color:
                                Number(product.qte) <= 5
                                  ? "#b91c1c"
                                  : "#166534",
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <StatusBadge
                            statut={product.status ? "actif" : "inactif"}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Stack
                            direction="row"
                            spacing={0.5}
                            justifyContent="flex-end"
                          >
                            <Tooltip title="Voir">
                              <IconButton
                                onClick={() =>
                                  navigate(`/produits/${product.id}`)
                                }
                              >
                                <VisibilityRounded fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Modifier">
                              <IconButton
                                onClick={() =>
                                  navigate(`/produits/${product.id}/modifier`)
                                }
                              >
                                <EditRounded fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Desactiver">
                              <IconButton
                                onClick={() =>
                                  setDeleteModal({ open: true, product })
                                }
                                sx={{ color: "#dc2626" }}
                              >
                                <DeleteOutlineRounded fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box sx={{ borderTop: "1px solid rgba(226,232,240,0.84)" }}>
                <TablePagination
                  component="div"
                  count={productsPage.totalElements}
                  page={productsPage.number}
                  onPageChange={(_event, nextPage) => setPage(nextPage)}
                  rowsPerPage={rowsPerPage}
                  onRowsPerPageChange={(event) => {
                    setRowsPerPage(Number(event.target.value));
                    setPage(0);
                  }}
                  rowsPerPageOptions={[5, 10, 20, 50]}
                  labelRowsPerPage="Lignes par page"
                />
              </Box>
            </>
          )}
        </Stack>
      </Paper>

      <ConfirmModal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, product: null })}
        onConfirm={handleDelete}
        title="Desactiver l'article"
        message={
          deleteModal.product
            ? `Le produit "${deleteModal.product.designation}" sera retire de la liste active.`
            : ""
        }
        confirmLabel="Desactiver"
      />
    </Box>
  );
}

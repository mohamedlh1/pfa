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
  DeleteOutlineRounded,
  EmailRounded,
  EditRounded,
  HomeRounded,
  LocalShippingRounded,
  PersonRounded,
  PhoneRounded,
  RefreshRounded,
  SearchRounded,
  VisibilityRounded,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import {
  Avatar,
  Box,
  Button,
  Chip,
  IconButton,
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
} from "@mui/material";
import {
  ConfirmModal,
  EmptyState,
  LoadingSpinner,
  SearchInput,
} from "../../components/shared";
import api, { endpoints } from "../../services/api";
import useAppStore from "../../hooks/useAppStore";

const surfaceStyles = {
  borderRadius: "28px",
  border: "1px solid rgba(148, 163, 184, 0.16)",
  boxShadow: "0 24px 60px rgba(15, 23, 42, 0.08)",
  background:
    "linear-gradient(180deg, rgba(255,255,255,0.98), rgba(248,250,252,0.96))",
};

const colHeaderSx = {
  py: 2,
  color: "text.secondary",
  fontSize: "0.76rem",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const avatarColors = [
  "#2563eb",
  "#059669",
  "#d97706",
  "#7c3aed",
  "#db2777",
  "#0891b2",
];

function getAvatarColor(value = "") {
  return avatarColors[
    Math.abs([...value].reduce((acc, char) => acc + char.charCodeAt(0), 0)) %
      avatarColors.length
  ];
}

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "F";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const normalizeSupplier = (supplier) => ({
  ...supplier,
  id: supplier.id,
  nom_res: supplier.nom_res || "",
  phone_res: supplier.phone_res || "",
  nom_so: supplier.nom_so || "",
  phone_so: supplier.phone_so || "",
  email: supplier.email || "",
  adresse: supplier.adresse || "",
  ville: supplier.ville || "",
});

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

export default function FournisseursList() {
  const navigate = useNavigate();
  const showSnackbar = useAppStore((state) => state.showSnackbar);

  const [suppliersPage, setSuppliersPage] = useState({
    content: [],
    number: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const hasLoadedSuppliersRef = useRef(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    supplier: null,
  });

  const deferredSearch = useDeferredValue(search.trim());

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        if (hasLoadedSuppliersRef.current) {
          setTableLoading(true);
        } else {
          setLoading(true);
        }

        const response = await api.get(endpoints.fournisseurs.list, {
          params: {
            page,
            size: rowsPerPage,
            search: deferredSearch || undefined,
          },
        });

        const payload = response.data || {};
        setSuppliersPage({
          content: (payload.content || []).map(normalizeSupplier),
          number: payload.number || 0,
          size: payload.size || rowsPerPage,
          totalElements: payload.totalElements || 0,
          totalPages: payload.totalPages || 0,
        });
        hasLoadedSuppliersRef.current = true;
      } catch (error) {
        showSnackbar(
          getErrorMessage(error, "Impossible de charger les fournisseurs."),
          "error",
        );
      } finally {
        setLoading(false);
        setTableLoading(false);
      }
    };

    fetchSuppliers();
  }, [page, rowsPerPage, deferredSearch, reloadKey, showSnackbar]);

  const suppliers = suppliersPage.content;

  const summaryCards = useMemo(() => {
    const withEmail = suppliers.filter((item) => item.email).length;
    const withCity = suppliers.filter((item) => item.ville).length;
    const withResp = suppliers.filter((item) => item.nom_res).length;

    return [
      {
        title: "Fournisseurs",
        value: suppliersPage.totalElements,
        subtitle: "Resultats backend",
        icon: <LocalShippingRounded />,
        accent: "#2563eb",
      },
      {
        title: "Dans cette page",
        value: suppliers.length,
        subtitle: `Page ${suppliersPage.number + 1} sur ${Math.max(suppliersPage.totalPages, 1)}`,
        icon: <VisibilityRounded />,
        accent: "#0f766e",
      },
      {
        title: "Avec email",
        value: withEmail,
        subtitle: "Contacts email renseignes",
        icon: <EmailRounded />,
        accent: "#7c3aed",
      },
      {
        title: "Avec ville",
        value: withCity,
        subtitle: "Adresse geographique connue",
        icon: <HomeRounded />,
        accent: "#d97706",
      },
    ];
  }, [
    suppliers,
    suppliersPage.number,
    suppliersPage.totalElements,
    suppliersPage.totalPages,
  ]);

  const handleResetFilters = () => {
    setSearch("");
    setPage(0);
  };

  const handleDelete = async () => {
    if (!deleteModal.supplier) return;

    try {
      await api.delete(endpoints.fournisseurs.delete(deleteModal.supplier.id));
      showSnackbar("Fournisseur supprime avec succes.", "success");
      if (suppliers.length === 1 && page > 0) {
        setPage(page - 1);
      }
      setReloadKey((previous) => previous + 1);
    } catch (error) {
      showSnackbar(
        getErrorMessage(error, "Impossible de supprimer le fournisseur."),
        "error",
      );
    } finally {
      setDeleteModal({ open: false, supplier: null });
    }
  };

  if (loading && !hasLoadedSuppliersRef.current) {
    return <LoadingSpinner message="Chargement des fournisseurs..." />;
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
              icon={<LocalShippingRounded />}
              label="Repertoire fournisseur"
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
              Fournisseurs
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
              onClick={() => navigate("/fournisseurs/ajouter")}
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
              Nouveau fournisseur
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
            <SearchRounded sx={{ color: "#0f172a" }} />
            <Typography fontWeight={800} sx={{ color: "#0f172a" }}>
              Recherche
            </Typography>
          </Box>

          <Stack
            direction={{ xs: "column", lg: "row" }}
            spacing={2}
            alignItems={{ xs: "stretch", lg: "center" }}
          >
            <SearchInput
              value={search}
              onChange={(value) => {
                startTransition(() => {
                  setSearch(value);
                  setPage(0);
                });
              }}
              placeholder="Rechercher nom, telephone, email ou ville"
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
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={colHeaderSx}>Fournisseur</TableCell>
                  <TableCell sx={colHeaderSx}>Responsable</TableCell>
                  <TableCell sx={colHeaderSx}>Coordonnees</TableCell>
                  <TableCell sx={colHeaderSx}>Ville</TableCell>
                  <TableCell align="right" sx={{ ...colHeaderSx, width: 170 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {suppliers.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      sx={{
                        py: 8,
                        textAlign: "center",
                        color: "text.secondary",
                      }}
                    >
                      <EmptyState
                        icon={LocalShippingRounded}
                        title="Aucun fournisseur"
                        description="Aucun fournisseur ne correspond a la recherche active."
                        actionLabel="Nouveau fournisseur"
                        onAction={() => navigate("/fournisseurs/ajouter")}
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  suppliers.map((supplier) => (
                    <TableRow
                      key={supplier.id}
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
                          <Avatar
                            sx={{
                              bgcolor: getAvatarColor(supplier.nom_so),
                              fontWeight: 900,
                            }}
                          >
                            {getInitials(supplier.nom_so)}
                          </Avatar>
                          <Box>
                            <Typography
                              sx={{ fontWeight: 800, color: "#0f172a" }}
                            >
                              {supplier.nom_so}
                            </Typography>
                            <Typography
                              sx={{
                                color: "#64748b",
                                fontSize: "0.82rem",
                              }}
                            >
                              Telephone societe: {supplier.phone_so || "-"}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Stack spacing={0.5}>
                          <Typography
                            sx={{ color: "#0f172a", fontWeight: 700 }}
                          >
                            {supplier.nom_res || "-"}
                          </Typography>
                          <Typography
                            sx={{ color: "#64748b", fontSize: "0.84rem" }}
                          >
                            {supplier.phone_res || "-"}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Stack spacing={0.5}>
                          <Typography
                            sx={{ color: "#0f172a", fontWeight: 700 }}
                          >
                            {supplier.email || "-"}
                          </Typography>
                          <Typography
                            sx={{ color: "#64748b", fontSize: "0.84rem" }}
                          >
                            {supplier.adresse || "-"}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Typography sx={{ color: "#334155", fontWeight: 600 }}>
                          {supplier.ville || "-"}
                        </Typography>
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
                                navigate(`/fournisseurs/${supplier.id}`)
                              }
                            >
                              <VisibilityRounded fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Modifier">
                            <IconButton
                              onClick={() =>
                                navigate(
                                  `/fournisseurs/${supplier.id}/modifier`,
                                )
                              }
                            >
                              <EditRounded fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Supprimer">
                            <IconButton
                              onClick={() =>
                                setDeleteModal({ open: true, supplier })
                              }
                              sx={{ color: "#dc2626" }}
                            >
                              <DeleteOutlineRounded fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <Box sx={{ borderTop: "1px solid rgba(226,232,240,0.84)" }}>
            <TablePagination
              component="div"
              count={suppliersPage.totalElements}
              page={suppliersPage.number}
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
        </Stack>
      </Paper>

      <ConfirmModal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, supplier: null })}
        onConfirm={handleDelete}
        title="Supprimer le fournisseur"
        message={
          deleteModal.supplier
            ? `Le fournisseur "${deleteModal.supplier.nom_so}" sera supprime du repertoire.`
            : ""
        }
        confirmLabel="Supprimer"
      />
    </Box>
  );
}

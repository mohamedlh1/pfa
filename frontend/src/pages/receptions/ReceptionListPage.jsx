import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AddRounded,
  DeleteOutlineRounded,
  EditRounded,
  ReceiptLongRounded,
  RefreshRounded,
  SearchRounded,
  VisibilityRounded,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import {
  Alert,
  Box,
  Button,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  MenuItem,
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
  PageHeader,
  SearchInput,
} from "../../components/shared";
import api, { endpoints } from "../../services/api";
import useAppStore from "../../hooks/useAppStore";
import { formatDate } from "../../utils/formatters";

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

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const normalizeReception = (reception) => ({
  ...reception,
  id: reception.id,
  user: reception.user || "",
  fournisseur: reception.fournisseur || "",
  numero_facture: reception.numero_facture || "",
  date: reception.date || "",
  upd_date: reception.upd_date || "",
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

export default function ReceptionListPage() {
  const navigate = useNavigate();
  const showSnackbar = useAppStore((state) => state.showSnackbar);

  const [receptionsPage, setReceptionsPage] = useState({
    content: [],
    number: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
  });
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    reception: null,
    loading: false,
  });
  const hasLoadedRef = useRef(false);

  const deferredSearch = useDeferredValue(search.trim());

  useEffect(() => {
    const loadSuppliers = async () => {
      try {
        const response = await api.get(endpoints.fournisseurs.list, {
          params: { page: 0, size: 300 },
        });
        const payload = response.data || {};
        setSuppliers(
          (payload.content || []).map((supplier) => ({
            id: supplier.id,
            nom_so: supplier.nom_so || "",
            ville: supplier.ville || "",
          })),
        );
      } catch (error) {
        showSnackbar(
          getErrorMessage(error, "Impossible de charger les fournisseurs."),
          "error",
        );
      }
    };

    loadSuppliers();
  }, [showSnackbar]);

  useEffect(() => {
    const fetchReceptions = async () => {
      try {
        if (hasLoadedRef.current) {
          setTableLoading(true);
        } else {
          setLoading(true);
        }

        const response = await api.get(endpoints.receptions.list, {
          params: {
            page,
            size: rowsPerPage,
            search: deferredSearch || undefined,
            dateDebut: dateFrom || undefined,
            dateFin: dateTo || undefined,
            idFournisseur: supplierId || undefined,
          },
        });

        const payload = response.data || {};
        setReceptionsPage({
          content: (payload.content || []).map(normalizeReception),
          number: payload.number || 0,
          size: payload.size || rowsPerPage,
          totalElements: payload.totalElements || 0,
          totalPages: payload.totalPages || 0,
        });
        hasLoadedRef.current = true;
      } catch (error) {
        showSnackbar(
          getErrorMessage(error, "Impossible de charger les receptions."),
          "error",
        );
      } finally {
        setLoading(false);
        setTableLoading(false);
      }
    };

    fetchReceptions();
  }, [
    page,
    rowsPerPage,
    deferredSearch,
    dateFrom,
    dateTo,
    supplierId,
    reloadKey,
    showSnackbar,
  ]);

  const receptions = receptionsPage.content;

  const summaryCards = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const suppliersOnPage = new Set(
      receptions.map((item) => item.fournisseur).filter(Boolean),
    ).size;
    const createdToday = receptions.filter(
      (item) => String(item.date || "").slice(0, 10) === today,
    ).length;
    const updatedToday = receptions.filter(
      (item) => String(item.upd_date || "").slice(0, 10) === today,
    ).length;

    return [
      {
        title: "Bons de reception",
        value: receptionsPage.totalElements,
        icon: <ReceiptLongRounded />,
        accent: "#2563eb",
      },
      {
        title: "Fournisseurs",
        value: suppliersOnPage,
        icon: <VisibilityRounded />,
        accent: "#0f766e",
      },
      {
        title: "Crees aujourd'hui",
        value: createdToday,
        icon: <AddRounded />,
        accent: "#7c3aed",
      },
      {
        title: "Mis a jour aujourd'hui",
        value: updatedToday,
        icon: <RefreshRounded />,
        accent: "#db2777",
      },
    ];
  }, [receptions, receptionsPage.totalElements]);

  const handleRefresh = () => {
    setReloadKey((current) => current + 1);
  };

  const handleDelete = async () => {
    if (!deleteModal.reception) {
      return;
    }

    setDeleteModal((prev) => ({ ...prev, loading: true }));
    try {
      const response = await api.delete(
        endpoints.receptions.delete(deleteModal.reception.id),
      );
      showSnackbar(
        response.data || "Bon de reception supprime avec succes",
        "success",
      );
      setDeleteModal({ open: false, reception: null, loading: false });
      handleRefresh();
    } catch (error) {
      setDeleteModal((prev) => ({ ...prev, loading: false }));
      showSnackbar(
        getErrorMessage(error, "Impossible de supprimer le bon de reception."),
        "error",
      );
    }
  };

  return (
    <Box>
      <PageHeader title="Receptions">
        <br />
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={() => navigate("/receptions/ajouter")}
          sx={{ fontWeight: 700, borderRadius: 2.5 }}
        >
          Nouvelle reception
        </Button>
      </PageHeader>
      <br />

      <Paper elevation={0} sx={{ ...surfaceStyles, p: 2.25, mb: 3 }}>
        <Stack spacing={2}>
          <Typography sx={{ color: "#0f172a", fontWeight: 800 }}>
            Filtres
          </Typography>
          <Box
            sx={{
              display: "grid",
              gap: 2,
              gridTemplateColumns: {
                xs: "1fr",
                md: "1.4fr 0.8fr 0.8fr 1fr",
                xl: "1.6fr 0.8fr 0.8fr 1fr",
              },
            }}
          >
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(0);
              }}
              placeholder="Rechercher numero facture..."
            />

            <TextField
              type="date"
              label="Date debut"
              value={dateFrom}
              onChange={(event) => {
                setDateFrom(event.target.value);
                setPage(0);
              }}
              InputLabelProps={{ shrink: true }}
              size="small"
            />

            <TextField
              type="date"
              label="Date fin"
              value={dateTo}
              onChange={(event) => {
                setDateTo(event.target.value);
                setPage(0);
              }}
              InputLabelProps={{ shrink: true }}
              size="small"
            />

            <TextField
              select
              label="Fournisseur"
              value={supplierId}
              onChange={(event) => {
                setSupplierId(event.target.value);
                setPage(0);
              }}
              size="small"
            >
              <MenuItem value="">Tous les fournisseurs</MenuItem>
              {suppliers.map((supplier) => (
                <MenuItem key={supplier.id} value={supplier.id}>
                  {supplier.nom_so}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </Stack>
      </Paper>

      <GridLikeSummary cards={summaryCards} />

      {loading ? (
        <LoadingSpinner message="Chargement des receptions..." />
      ) : (
        <Paper elevation={0} sx={surfaceStyles}>
          {tableLoading && (
            <Box sx={{ px: 3, pt: 2 }}>
              <Alert severity="info" sx={{ borderRadius: 2.5 }}>
                Mise a jour du tableau...
              </Alert>
            </Box>
          )}

          {receptions.length === 0 ? (
            <EmptyState
              icon={ReceiptLongRounded}
              title="Aucune reception trouvee"
              description="Ajustez les filtres ou ajoutez un nouveau bon de reception."
              actionLabel="Nouvelle reception"
              onAction={() => navigate("/receptions/ajouter")}
            />
          ) : (
            <>
              <TableContainer
                sx={{
                  opacity: tableLoading ? 0.72 : 1,
                  transition: "opacity 0.2s ease",
                }}
              >
                <Table sx={{ minWidth: 960 }}>
                  <TableHead
                    sx={{ backgroundColor: "rgba(248, 250, 252, 0.8)" }}
                  >
                    <TableRow>
                      <TableCell sx={colHeaderSx}>ID</TableCell>
                      <TableCell sx={colHeaderSx}>Facture</TableCell>
                      <TableCell sx={colHeaderSx}>Fournisseur</TableCell>
                      <TableCell sx={colHeaderSx}>Date</TableCell>
                      <TableCell sx={colHeaderSx}>Modifie le</TableCell>
                      <TableCell sx={colHeaderSx}>Saisi par</TableCell>
                      <TableCell align="right" sx={colHeaderSx}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {receptions.map((row) => (
                      <TableRow
                        key={row.id}
                        hover
                        sx={{
                          "&:last-child td, &:last-child th": { border: 0 },
                          "&:hover": {
                            backgroundColor: "rgba(248, 250, 252, 0.6)",
                          },
                        }}
                      >
                        <TableCell sx={{ fontWeight: 800, color: "#0f172a" }}>
                          #{row.id}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={row.numero_facture || "-"}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              backgroundColor: "rgba(16,185,129,0.10)",
                              color: "#059669",
                              borderRadius: "8px",
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "#0f172a" }}>
                          {row.fournisseur || "-"}
                        </TableCell>
                        <TableCell sx={{ color: "#475569" }}>
                          {row.date ? formatDate(row.date) : "-"}
                        </TableCell>
                        <TableCell sx={{ color: "#475569" }}>
                          {row.upd_date ? formatDate(row.upd_date) : "-"}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={row.user || "-"}
                            size="small"
                            variant="outlined"
                            sx={{ borderRadius: "8px", fontWeight: 600 }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Stack
                            direction="row"
                            spacing={0.5}
                            justifyContent="flex-end"
                          >
                            <Tooltip title="Afficher" arrow>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  navigate(`/receptions/${row.id}`)
                                }
                                sx={{
                                  color: "#2563eb",
                                  backgroundColor: "rgba(37,99,235,0.08)",
                                  "&:hover": {
                                    backgroundColor: "rgba(37,99,235,0.14)",
                                  },
                                }}
                              >
                                <VisibilityRounded fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Modifier" arrow>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  navigate(`/receptions/${row.id}/modifier`)
                                }
                                sx={{
                                  color: "#0f766e",
                                  backgroundColor: "rgba(15,118,110,0.08)",
                                  "&:hover": {
                                    backgroundColor: "rgba(15,118,110,0.14)",
                                  },
                                }}
                              >
                                <EditRounded fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Supprimer" arrow>
                              <IconButton
                                size="small"
                                onClick={() =>
                                  setDeleteModal({
                                    open: true,
                                    reception: row,
                                    loading: false,
                                  })
                                }
                                sx={{
                                  color: "#dc2626",
                                  backgroundColor: "rgba(220,38,38,0.08)",
                                  "&:hover": {
                                    backgroundColor: "rgba(220,38,38,0.14)",
                                  },
                                }}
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

              <TablePagination
                component="div"
                count={receptionsPage.totalElements}
                page={receptionsPage.number}
                onPageChange={(_event, nextPage) => setPage(nextPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(event) => {
                  setRowsPerPage(parseInt(event.target.value, 10));
                  setPage(0);
                }}
                rowsPerPageOptions={[5, 10, 25, 50]}
                labelRowsPerPage="Lignes par page :"
                labelDisplayedRows={({ from, to, count }) =>
                  `${from}–${to} sur ${count !== -1 ? count : `plus de ${to}`}`
                }
                sx={{
                  borderTop: "1px solid",
                  borderColor: "divider",
                  "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows":
                    {
                      fontSize: "0.8125rem",
                      color: "text.secondary",
                    },
                }}
              />
            </>
          )}
        </Paper>
      )}

      <ConfirmModal
        open={deleteModal.open}
        onClose={() =>
          setDeleteModal({ open: false, reception: null, loading: false })
        }
        onConfirm={handleDelete}
        title="Supprimer reception"
        message={
          deleteModal.reception
            ? `Voulez-vous supprimer le bon de reception ${deleteModal.reception.numero_facture || `#${deleteModal.reception.id}`} ?`
            : ""
        }
        confirmLabel={deleteModal.loading ? "Suppression..." : "Supprimer"}
        cancelLabel="Annuler"
        severity="error"
      />
    </Box>
  );
}

function GridLikeSummary({ cards }) {
  return (
    <Box
      sx={{
        display: "grid",
        gap: 2,
        mb: 3,
        gridTemplateColumns: {
          xs: "1fr",
          md: "repeat(2, minmax(0, 1fr))",
          xl: "repeat(4, minmax(0, 1fr))",
        },
      }}
    >
      {cards.map((card) => (
        <SummaryCard key={card.title} {...card} />
      ))}
    </Box>
  );
}

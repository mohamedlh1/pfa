import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AddRounded,
  DeleteOutlineRounded,
  EditRounded,
  ReceiptLongRounded,
  RefreshRounded,
  VisibilityRounded,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import {
  Alert,
  Box,
  Button,
  Chip,
  IconButton,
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

const normalizeVente = (vente) => ({
  id: vente.id,
  user: vente.user || "",
  client: vente.client || "",
  date: vente.date || "",
  upd_date: vente.upd_date || "",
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

export default function VenteListPage() {
  const navigate = useNavigate();
  const showSnackbar = useAppStore((state) => state.showSnackbar);

  const [ventesPage, setVentesPage] = useState({
    content: [],
    number: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
  });
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [clientId, setClientId] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    vente: null,
    loading: false,
  });
  const hasLoadedRef = useRef(false);

  const deferredSearch = useDeferredValue(search.trim());

  useEffect(() => {
    const loadClients = async () => {
      try {
        const response = await api.get(endpoints.clients.list, {
          params: { page: 0, size: 300 },
        });
        const payload = response.data || {};
        setClients(
          (payload.content || []).map((client) => ({
            id: client.id,
            nom_prenom: client.nom_prenom || "",
            phone: client.phone || "",
            email: client.email || "",
          })),
        );
      } catch (error) {
        showSnackbar(
          getErrorMessage(error, "Impossible de charger les clients."),
          "error",
        );
      }
    };

    loadClients();
  }, [showSnackbar]);

  useEffect(() => {
    const fetchVentes = async () => {
      try {
        if (hasLoadedRef.current) {
          setTableLoading(true);
        } else {
          setLoading(true);
        }

        const response = await api.get(endpoints.ventes.list, {
          params: {
            page,
            size: rowsPerPage,
            search: deferredSearch || undefined,
            dateDebut: dateFrom || undefined,
            dateFin: dateTo || undefined,
            idClient: clientId || undefined,
          },
        });

        const payload = response.data || {};
        setVentesPage({
          content: (payload.content || []).map(normalizeVente),
          number: payload.number || 0,
          size: payload.size || rowsPerPage,
          totalElements: payload.totalElements || 0,
          totalPages: payload.totalPages || 0,
        });
        hasLoadedRef.current = true;
      } catch (error) {
        showSnackbar(
          getErrorMessage(error, "Impossible de charger les ventes."),
          "error",
        );
      } finally {
        setLoading(false);
        setTableLoading(false);
      }
    };

    fetchVentes();
  }, [
    page,
    rowsPerPage,
    deferredSearch,
    dateFrom,
    dateTo,
    clientId,
    reloadKey,
    showSnackbar,
  ]);

  const ventes = ventesPage.content;

  const summaryCards = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const clientsOnPage = new Set(
      ventes.map((item) => item.client).filter(Boolean),
    ).size;
    const createdToday = ventes.filter(
      (item) => String(item.date || "").slice(0, 10) === today,
    ).length;
    const updatedToday = ventes.filter(
      (item) => String(item.upd_date || "").slice(0, 10) === today,
    ).length;

    return [
      {
        title: "Ventes trouvees",
        value: ventesPage.totalElements,
        subtitle: "Resultats renvoyes par le backend",
        icon: <ReceiptLongRounded />,
        accent: "#2563eb",
      },
      {
        title: "Clients sur la page",
        value: clientsOnPage,
        subtitle: "Clients distincts affiches",
        icon: <VisibilityRounded />,
        accent: "#0f766e",
      },
      {
        title: "Creees aujourd'hui",
        value: createdToday,
        subtitle: "Ventes enregistrees aujourd'hui",
        icon: <AddRounded />,
        accent: "#7c3aed",
      },
      {
        title: "Modifiees aujourd'hui",
        value: updatedToday,
        subtitle: "Ventes modifiees aujourd'hui",
        icon: <RefreshRounded />,
        accent: "#db2777",
      },
    ];
  }, [ventes, ventesPage.totalElements]);

  const handleRefresh = () => {
    setReloadKey((current) => current + 1);
  };

  const handleDelete = async () => {
    if (!deleteModal.vente) {
      return;
    }

    setDeleteModal((prev) => ({ ...prev, loading: true }));
    try {
      const response = await api.delete(
        endpoints.ventes.delete(deleteModal.vente.id),
      );
      showSnackbar(response.data || "Vente supprimee avec succes", "success");
      setDeleteModal({ open: false, vente: null, loading: false });
      handleRefresh();
    } catch (error) {
      setDeleteModal((prev) => ({ ...prev, loading: false }));
      showSnackbar(
        getErrorMessage(error, "Impossible de supprimer la vente."),
        "error",
      );
    }
  };

  return (
    <Box>
      <PageHeader title="Ventes">
        <br />
        <Button
          variant="contained"
          startIcon={<AddRounded />}
          onClick={() => navigate("/ventes/ajouter")}
          sx={{ fontWeight: 700, borderRadius: 2.5 }}
        >
          Nouvelle vente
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
              placeholder="Rechercher client, telephone ou email..."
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
              label="Client"
              value={clientId}
              onChange={(event) => {
                setClientId(event.target.value);
                setPage(0);
              }}
              size="small"
            >
              <MenuItem value="">Tous les clients</MenuItem>
              {clients.map((client) => (
                <MenuItem key={client.id} value={client.id}>
                  {client.nom_prenom}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </Stack>
      </Paper>

      <GridLikeSummary cards={summaryCards} />

      {loading ? (
        <LoadingSpinner message="Chargement des ventes..." />
      ) : (
        <Paper elevation={0} sx={surfaceStyles}>
          {tableLoading && (
            <Box sx={{ px: 3, pt: 2 }}>
              <Alert severity="info" sx={{ borderRadius: 2.5 }}>
                Mise a jour du tableau...
              </Alert>
            </Box>
          )}

          {ventes.length === 0 ? (
            <EmptyState
              icon={ReceiptLongRounded}
              title="Aucune vente trouvee"
              description="Ajustez les filtres ou ajoutez une nouvelle vente."
              actionLabel="Nouvelle vente"
              onAction={() => navigate("/ventes/ajouter")}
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
                      <TableCell sx={colHeaderSx}>Client</TableCell>
                      <TableCell sx={colHeaderSx}>Date</TableCell>
                      <TableCell sx={colHeaderSx}>Modifie le</TableCell>
                      <TableCell sx={colHeaderSx}>Saisi par</TableCell>
                      <TableCell align="right" sx={colHeaderSx}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {ventes.map((row) => (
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
                            label={row.client || "-"}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              backgroundColor: "rgba(37,99,235,0.10)",
                              color: "#2563eb",
                              borderRadius: "8px",
                            }}
                          />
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
                                onClick={() => navigate(`/ventes/${row.id}`)}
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
                                  navigate(`/ventes/${row.id}/modifier`)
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
                                    vente: row,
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
                count={ventesPage.totalElements}
                page={ventesPage.number}
                onPageChange={(_event, nextPage) => setPage(nextPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(event) => {
                  setRowsPerPage(parseInt(event.target.value, 10));
                  setPage(0);
                }}
                rowsPerPageOptions={[5, 10, 25, 50]}
                labelRowsPerPage="Lignes par page :"
                labelDisplayedRows={({ from, to, count }) =>
                  `${from}-${to} sur ${count !== -1 ? count : `plus de ${to}`}`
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
          setDeleteModal({ open: false, vente: null, loading: false })
        }
        onConfirm={handleDelete}
        title="Supprimer vente"
        message={
          deleteModal.vente
            ? `Voulez-vous supprimer la vente #${deleteModal.vente.id} ?`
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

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
  EditRounded,
  EmailRounded,
  HomeRounded,
  PersonRounded,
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
  PageHeader,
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
  if (parts.length === 0) return "C";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const normalizeClient = (client) => ({
  ...client,
  id: client.id,
  nom_prenom: client.nom_prenom || "",
  phone: client.phone || "",
  email: client.email || "",
  adresse: client.adresse || "",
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

export default function ClientsList() {
  const navigate = useNavigate();
  const showSnackbar = useAppStore((state) => state.showSnackbar);

  const [clientsPage, setClientsPage] = useState({
    content: [],
    number: 0,
    size: 10,
    totalElements: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const hasLoadedClientsRef = useRef(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    client: null,
  });

  const deferredSearch = useDeferredValue(search.trim());

  useEffect(() => {
    const fetchClients = async () => {
      try {
        if (hasLoadedClientsRef.current) {
          setTableLoading(true);
        } else {
          setLoading(true);
        }

        const response = await api.get(endpoints.clients.list, {
          params: {
            page,
            size: rowsPerPage,
            search: deferredSearch || undefined,
          },
        });

        const payload = response.data || {};
        setClientsPage({
          content: (payload.content || []).map(normalizeClient),
          number: payload.number || 0,
          size: payload.size || rowsPerPage,
          totalElements: payload.totalElements || 0,
          totalPages: payload.totalPages || 0,
        });
        hasLoadedClientsRef.current = true;
      } catch (error) {
        showSnackbar(
          getErrorMessage(error, "Erreur lors du chargement des clients."),
          "error",
        );
      } finally {
        setLoading(false);
        setTableLoading(false);
      }
    };

    fetchClients();
  }, [page, rowsPerPage, deferredSearch, reloadKey, showSnackbar]);

  const clients = clientsPage.content;

  const summaryCards = useMemo(() => {
    const withEmail = clients.filter((client) => client.email).length;
    const withAddress = clients.filter((client) => client.adresse).length;

    return [
      {
        title: "Clients trouves",
        value: clientsPage.totalElements,
        subtitle: "Resultats renvoyes par le backend",
        icon: <PersonRounded />,
        accent: "#2563eb",
      },
      {
        title: "Dans cette page",
        value: clients.length,
        subtitle: `Page ${clientsPage.number + 1} sur ${Math.max(clientsPage.totalPages, 1)}`,
        icon: <VisibilityRounded />,
        accent: "#0f766e",
      },
      {
        title: "Avec email",
        value: withEmail,
        subtitle: "Clients ayant une adresse email",
        icon: <EmailRounded />,
        accent: "#7c3aed",
      },
      {
        title: "Avec adresse",
        value: withAddress,
        subtitle: "Clients ayant une adresse postale",
        icon: <HomeRounded />,
        accent: "#d97706",
      },
    ];
  }, [
    clients,
    clientsPage.number,
    clientsPage.totalElements,
    clientsPage.totalPages,
  ]);

  const handleResetFilters = () => {
    setSearch("");
    setPage(0);
  };

  const handleDelete = async () => {
    if (!deleteModal.client) return;

    try {
      await api.delete(endpoints.clients.delete(deleteModal.client.id));
      showSnackbar("Client supprime avec succes.", "success");
      if (clients.length === 1 && page > 0) {
        setPage(page - 1);
      }
      setReloadKey((previous) => previous + 1);
    } catch (error) {
      showSnackbar(
        getErrorMessage(error, "Impossible de supprimer le client."),
        "error",
      );
    } finally {
      setDeleteModal({ open: false, client: null });
    }
  };

  if (loading && !hasLoadedClientsRef.current) {
    return <LoadingSpinner message="Chargement des clients..." />;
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
            "linear-gradient(135deg, rgba(15,23,42,0.98) 0%, rgba(30,41,59,0.96) 48%, rgba(79,70,229,0.84) 100%)",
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
              icon={<PersonRounded />}
              label="Repertoire client"
              sx={{
                mb: 1.6,
                color: "#e0e7ff",
                backgroundColor: "rgba(255,255,255,0.10)",
                border: "1px solid rgba(255,255,255,0.12)",
                fontWeight: 800,
              }}
            />
            <Typography
              variant="h4"
              sx={{ fontWeight: 900, letterSpacing: "-0.04em" }}
            >
              Clients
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
              onClick={() => navigate("/clients/ajouter")}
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
              Nouveau client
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
            <TextField
              fullWidth
              value={search}
              placeholder="Rechercher nom, email ou telephone"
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
                  <TableCell sx={colHeaderSx}>Client</TableCell>
                  <TableCell sx={colHeaderSx}>Contact</TableCell>
                  <TableCell sx={colHeaderSx}>Adresse</TableCell>
                  <TableCell align="right" sx={{ ...colHeaderSx, width: 170 }}>
                    Actions
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {clients.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      sx={{
                        py: 8,
                        textAlign: "center",
                        color: "text.secondary",
                      }}
                    >
                      <EmptyState
                        icon={PersonRounded}
                        title="Aucun client"
                        description="Aucun client ne correspond a la recherche active."
                        actionLabel="Nouveau client"
                        onAction={() => navigate("/clients/ajouter")}
                      />
                    </TableCell>
                  </TableRow>
                ) : (
                  clients.map((client) => (
                    <TableRow
                      key={client.id}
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
                              bgcolor: getAvatarColor(client.nom_prenom),
                              fontWeight: 900,
                            }}
                          >
                            {getInitials(client.nom_prenom)}
                          </Avatar>
                          <Box>
                            <Typography
                              sx={{ fontWeight: 800, color: "#0f172a" }}
                            >
                              {client.nom_prenom}
                            </Typography>
                            <Typography
                              sx={{
                                color: "#64748b",
                                fontSize: "0.82rem",
                              }}
                            >
                              Client enregistre dans le backend
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Stack spacing={0.6}>
                          <Typography
                            sx={{ color: "#0f172a", fontWeight: 700 }}
                          >
                            {client.email || "-"}
                          </Typography>
                          <Typography
                            sx={{ color: "#64748b", fontSize: "0.84rem" }}
                          >
                            {client.phone || "-"}
                          </Typography>
                        </Stack>
                      </TableCell>

                      <TableCell>
                        <Typography sx={{ color: "#334155", fontWeight: 600 }}>
                          {client.adresse || "-"}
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
                              onClick={() => navigate(`/clients/${client.id}`)}
                            >
                              <VisibilityRounded fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Modifier">
                            <IconButton
                              onClick={() =>
                                navigate(`/clients/${client.id}/modifier`)
                              }
                            >
                              <EditRounded fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Supprimer">
                            <IconButton
                              onClick={() =>
                                setDeleteModal({ open: true, client })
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
              count={clientsPage.totalElements}
              page={clientsPage.number}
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
        onClose={() => setDeleteModal({ open: false, client: null })}
        onConfirm={handleDelete}
        title="Supprimer le client"
        message={
          deleteModal.client
            ? `Le client "${deleteModal.client.nom_prenom}" sera supprime du repertoire.`
            : ""
        }
        confirmLabel="Supprimer"
      />
    </Box>
  );
}

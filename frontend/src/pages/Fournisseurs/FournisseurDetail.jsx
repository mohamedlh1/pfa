import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowBackRounded,
  DeleteOutlineRounded,
  EditRounded,
  EmailRounded,
  HomeRounded,
  LocalShippingRounded,
  PersonRounded,
  PhoneRounded,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import {
  Avatar,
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
import { ConfirmModal, LoadingSpinner, PageHeader } from "../../components/shared";
import api, { endpoints } from "../../services/api";
import useAppStore from "../../hooks/useAppStore";

const surfaceStyles = {
  borderRadius: 6,
  border: "1px solid rgba(148, 163, 184, 0.18)",
  boxShadow: "0 24px 60px rgba(15, 23, 42, 0.08)",
  background:
    "linear-gradient(180deg, rgba(255,255,255,0.98), rgba(248,250,252,0.96))",
};

function InfoRow({ label, value, children }) {
  return (
    <Stack
      direction="row"
      justifyContent="space-between"
      gap={2}
      sx={{ py: 1.4, borderBottom: "1px solid #eef2f7" }}
    >
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ fontWeight: 700 }}
      >
        {label}
      </Typography>
      <Box sx={{ textAlign: "right" }}>
        {children || (
          <Typography sx={{ fontWeight: 700 }}>{value ?? "-"}</Typography>
        )}
      </Box>
    </Stack>
  );
}

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "F";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export default function FournisseurDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const showSnackbar = useAppStore((state) => state.showSnackbar);

  const [supplier, setSupplier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);

  useEffect(() => {
    const fetchSupplier = async () => {
      try {
        setLoading(true);
        const response = await api.get(endpoints.fournisseurs.detail(id));
        setSupplier(response.data || null);
      } catch (error) {
        showSnackbar(
          getErrorMessage(error, "Fournisseur introuvable."),
          "error",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSupplier();
  }, [id, showSnackbar]);

  const displayName = useMemo(
    () => supplier?.nom_so || "Fournisseur",
    [supplier],
  );

  const handleDelete = async () => {
    try {
      await api.delete(endpoints.fournisseurs.delete(id));
      showSnackbar("Fournisseur supprime avec succes.", "success");
      navigate("/fournisseurs");
    } catch (error) {
      showSnackbar(
        getErrorMessage(error, "Impossible de supprimer le fournisseur."),
        "error",
      );
    } finally {
      setDeleteModal(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Chargement de la fiche fournisseur..." />;
  }

  if (!supplier) {
    return (
      <Box>
        <PageHeader title="Fournisseur introuvable">
          <Button
            startIcon={<ArrowBackRounded />}
            variant="outlined"
            onClick={() => navigate("/fournisseurs")}
          >
            Retour
          </Button>
        </PageHeader>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader title={displayName} subtitle={supplier.email || "Fournisseur sans email"}>
        <Button
          startIcon={<ArrowBackRounded />}
          variant="outlined"
          onClick={() => navigate("/fournisseurs")}
          sx={{ borderRadius: 2, textTransform: "none", fontWeight: 700 }}
        >
          Retour
        </Button>
        <Button
          startIcon={<EditRounded />}
          variant="contained"
          onClick={() => navigate(`/fournisseurs/${supplier.id}/modifier`)}
          sx={{
            borderRadius: 2,
            textTransform: "none",
            fontWeight: 700,
            background: "linear-gradient(135deg, #1d4ed8, #0ea5e9)",
          }}
        >
          Modifier
        </Button>
        <Button
          startIcon={<DeleteOutlineRounded />}
          variant="outlined"
          onClick={() => setDeleteModal(true)}
          sx={{ borderRadius: 2, textTransform: "none", fontWeight: 700 }}
          color="error"
        >
          Supprimer
        </Button>
      </PageHeader>

      <Card
        elevation={0}
        sx={{
          ...surfaceStyles,
          mb: 3,
          overflow: "hidden",
          background:
            "linear-gradient(145deg, rgba(15,23,42,0.98), rgba(14,165,233,0.92))",
          color: "common.white",
        }}
      >
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Stack spacing={2.2}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                label={`Fournisseur #${supplier.id}`}
                sx={{
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.14)",
                  color: "common.white",
                  fontWeight: 700,
                }}
              />
              <Chip
                label={supplier.ville || "Ville inconnue"}
                sx={{
                  borderRadius: 999,
                  backgroundColor: "rgba(255,255,255,0.14)",
                  color: "common.white",
                  fontWeight: 700,
                }}
              />
            </Stack>
            <Typography
              variant="h3"
              sx={{ fontWeight: 800, maxWidth: 760, lineHeight: 1.1 }}
            >
              {displayName}
            </Typography>
            <Typography
              sx={{
                maxWidth: 760,
                color: "rgba(255,255,255,0.78)",
                lineHeight: 1.8,
              }}
            >
              La fiche reprend uniquement les champs exposes par le backend
              Fournisseur.
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        <Grid item xs={12} xl={8}>
          <Stack spacing={3}>
            <Card elevation={0} sx={{ ...surfaceStyles }}>
              <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                  Informations fournisseur
                </Typography>
                <Divider />
                <InfoRow label="Nom societe" value={supplier.nom_so} />
                <Divider />
                <InfoRow label="Telephone societe" value={supplier.phone_so} />
                <Divider />
                <InfoRow label="Nom responsable" value={supplier.nom_res} />
                <Divider />
                <InfoRow label="Telephone responsable" value={supplier.phone_res} />
                <Divider />
                <InfoRow label="Email" value={supplier.email} />
                <Divider />
                <InfoRow label="Ville" value={supplier.ville} />
                <Divider />
                <InfoRow label="Adresse" value={supplier.adresse} />
              </CardContent>
            </Card>

            <Card elevation={0} sx={{ ...surfaceStyles }}>
              <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                  Notes backend
                </Typography>
                <Typography sx={{ color: "text.secondary", lineHeight: 1.9 }}>
                  Le backend Fournisseur ne fournit pas de statut, image ou
                  historique. La fiche reste concentree sur les coordonnees
                  commerciales et la localisation.
                </Typography>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        <Grid item xs={12} xl={4}>
          <Stack spacing={3}>
            <Card elevation={0} sx={{ ...surfaceStyles }}>
              <CardContent sx={{ p: 2.5 }}>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  spacing={2}
                >
                  <Box>
                    <Typography sx={{ color: "text.secondary", mb: 0.4 }}>
                      Profil
                    </Typography>
                    <Typography
                      variant="h5"
                      sx={{ fontWeight: 800, color: "text.primary" }}
                    >
                      {displayName}
                    </Typography>
                  </Box>
                  <Avatar
                    sx={{
                      width: 56,
                      height: 56,
                      fontWeight: 900,
                      bgcolor: alpha("#2563eb", 0.14),
                      color: "#1d4ed8",
                    }}
                  >
                    {getInitials(displayName)}
                  </Avatar>
                </Stack>
              </CardContent>
            </Card>

            <Card elevation={0} sx={{ ...surfaceStyles }}>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                  Contact rapide
                </Typography>
                <Stack spacing={1.2}>
                  <Chip
                    icon={<PhoneRounded />}
                    label={supplier.phone_so || "-"}
                    variant="outlined"
                    sx={{ justifyContent: "flex-start", fontWeight: 700 }}
                  />
                  <Chip
                    icon={<PersonRounded />}
                    label={supplier.nom_res || "-"}
                    variant="outlined"
                    sx={{ justifyContent: "flex-start", fontWeight: 700 }}
                  />
                  <Chip
                    icon={<EmailRounded />}
                    label={supplier.email || "-"}
                    variant="outlined"
                    sx={{ justifyContent: "flex-start", fontWeight: 700 }}
                  />
                  <Chip
                    icon={<HomeRounded />}
                    label={supplier.ville || "-"}
                    variant="outlined"
                    sx={{ justifyContent: "flex-start", fontWeight: 700 }}
                  />
                </Stack>
              </CardContent>
            </Card>

            <Card
              elevation={0}
              sx={{
                ...surfaceStyles,
                background:
                  "linear-gradient(145deg, rgba(14,165,233,0.08), rgba(99,102,241,0.06))",
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                  Identifiant
                </Typography>
                <Typography sx={{ color: "text.secondary" }}>
                  #{supplier.id}
                </Typography>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      <ConfirmModal
        open={deleteModal}
        onClose={() => setDeleteModal(false)}
        onConfirm={handleDelete}
        title="Supprimer le fournisseur"
        message={`Le fournisseur "${displayName}" sera supprime definitivement du backend.`}
        confirmLabel="Supprimer"
      />
    </Box>
  );
}

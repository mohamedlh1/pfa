import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowBackRounded,
  DeleteOutlineRounded,
  EditRounded,
  ReceiptRounded,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { ConfirmModal, LoadingSpinner } from "../../components/shared";
import api, { endpoints } from "../../services/api";
import useAppStore from "../../hooks/useAppStore";
import { formatCurrency, formatDate } from "../../utils/formatters";

const panelSx = {
  borderRadius: "28px",
  border: "1px solid rgba(148, 163, 184, 0.16)",
  background:
    "linear-gradient(180deg, rgba(255,255,255,0.98), rgba(248,250,252,0.96))",
  boxShadow: "0 20px 48px rgba(15, 23, 42, 0.08)",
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
  userId: vente.userId || "",
  clientId: vente.clientId || "",
  date: vente.date || "",
  upd_date: vente.upd_date || "",
  venteArticles: Array.isArray(vente.venteArticles) ? vente.venteArticles : [],
});

const normalizeArticle = (article) => ({
  id: article.id,
  designation: article.designation || "",
  categorie: article.categorie || "",
});

const normalizeClient = (client) => ({
  id: client.id,
  nom_prenom: client.nom_prenom || "",
  phone: client.phone || "",
  email: client.email || "",
  adresse: client.adresse || "",
});

function SectionHeader({ eyebrow, title }) {
  return (
    <Box sx={{ mb: 2.5 }}>
      <Typography
        variant="overline"
        sx={{ color: "#64748b", fontWeight: 800, letterSpacing: "0.24em" }}
      >
        {eyebrow}
      </Typography>
      <Typography
        variant="h6"
        sx={{ color: "#0f172a", fontWeight: 900, mt: 0.25 }}
      >
        {title}
      </Typography>
    </Box>
  );
}

const DetailCard = ({ title, value, accent }) => (
  <Box
    sx={{
      p: 2,
      borderRadius: 3,
      backgroundColor: "#fff",
      border: `1px solid ${alpha(accent, 0.14)}`,
    }}
  >
    <Typography sx={{ color: "#64748b", fontSize: "0.8rem" }}>
      {title}
    </Typography>
    <Typography sx={{ color: "#0f172a", fontWeight: 800, mt: 0.45 }}>
      {value}
    </Typography>
  </Box>
);

function getLineTotal(line) {
  const unitPrice = Number(line.prix_ht || 0);
  const qty = Number(line.qte || 0);
  const remise = Number(line.remise || 0);
  const tva = Number(line.tva || 0);
  return unitPrice * qty + unitPrice * qty * (tva / 100) - remise;
}

export default function VenteDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const showSnackbar = useAppStore((state) => state.showSnackbar);

  const [loading, setLoading] = useState(true);
  const [vente, setVente] = useState(null);
  const [client, setClient] = useState(null);
  const [articles, setArticles] = useState([]);
  const [error, setError] = useState("");
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    loading: false,
  });

  useEffect(() => {
    const loadVente = async () => {
      try {
        setLoading(true);

        const detailResponse = await api.get(endpoints.ventes.detail(id));
        const detailData = normalizeVente(detailResponse.data || {});

        const requests = [
          detailData.clientId
            ? api.get(endpoints.clients.detail(detailData.clientId))
            : Promise.resolve({ data: null }),
          api.get(endpoints.produits.list, { params: { page: 0, size: 500 } }),
        ];

        const [clientResponse, articlesResponse] = await Promise.all(requests);

        setVente(detailData);
        setClient(clientResponse.data ? normalizeClient(clientResponse.data) : null);
        setArticles(
          (articlesResponse.data?.content || []).map(normalizeArticle),
        );
      } catch (requestError) {
        const message = getErrorMessage(
          requestError,
          "Impossible de charger la vente.",
        );
        setError(message);
        showSnackbar(message, "error");
      } finally {
        setLoading(false);
      }
    };

    loadVente();
  }, [id, showSnackbar]);

  const articleMap = useMemo(
    () => new Map(articles.map((article) => [String(article.id), article])),
    [articles],
  );

  const totals = useMemo(() => {
    const totalHT =
      vente?.venteArticles?.reduce(
        (sum, line) => sum + Number(line.prix_ht || 0) * Number(line.qte || 0),
        0,
      ) || 0;

    const totalTVA =
      vente?.venteArticles?.reduce(
        (sum, line) =>
          sum +
          Number(line.prix_ht || 0) * Number(line.qte || 0) * (Number(line.tva || 0) / 100),
        0,
      ) || 0;

    const totalRemise =
      vente?.venteArticles?.reduce(
        (sum, line) => sum + Number(line.remise || 0),
        0,
      ) || 0;

    const totalTTC =
      vente?.venteArticles?.reduce(
        (sum, line) => sum + Number(line.total_ttc ?? getLineTotal(line) ?? 0),
        0,
      ) || 0;

    return { totalHT, totalTVA, totalRemise, totalTTC };
  }, [vente]);

  const handleDelete = async () => {
    if (!vente) return;

    setDeleteModal((previous) => ({ ...previous, loading: true }));
    try {
      const response = await api.delete(endpoints.ventes.delete(vente.id));
      showSnackbar(response.data || "Vente supprimee avec succes", "success");
      setDeleteModal({ open: false, loading: false });
      navigate("/ventes");
    } catch (deleteError) {
      setDeleteModal((previous) => ({ ...previous, loading: false }));
      showSnackbar(
        getErrorMessage(deleteError, "Impossible de supprimer la vente."),
        "error",
      );
    }
  };

  if (loading) {
    return <LoadingSpinner message="Chargement de la vente..." />;
  }

  if (error || !vente) {
    return (
      <Alert severity="error" sx={{ borderRadius: 3 }}>
        {error || "Vente introuvable."}
      </Alert>
    );
  }

  return (
    <Box sx={{ minHeight: "100%", pb: 5 }}>
      <Box sx={{ maxWidth: 1380, mx: "auto" }}>
        <Paper
          elevation={0}
          sx={{
            mb: 3,
            p: { xs: 2.5, md: 3.5 },
            borderRadius: "32px",
            overflow: "hidden",
            position: "relative",
            background:
              "linear-gradient(135deg, rgba(15,23,42,0.98) 0%, rgba(30,41,59,0.96) 48%, rgba(16,185,129,0.84) 100%)",
            boxShadow: "0 22px 60px rgba(15,23,42,0.16)",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: -80,
              right: -40,
              width: 220,
              height: 220,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(16,185,129,0.22) 0%, transparent 70%)",
            }}
          />

          <Stack
            direction={{ xs: "column", lg: "row" }}
            spacing={2.5}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", lg: "center" }}
            sx={{ position: "relative", zIndex: 1 }}
          >
            <Box>
              <Chip
                icon={<ReceiptRounded />}
                label="Detail vente"
                sx={{
                  mb: 1.5,
                  color: "#d1fae5",
                  backgroundColor: "rgba(255,255,255,0.10)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  fontWeight: 800,
                }}
              />
              <Typography variant="h4" sx={{ fontWeight: 900, color: "white" }}>
                {client?.nom_prenom || `Vente #${vente.id}`}
              </Typography>
              <Typography sx={{ color: "rgba(255,255,255,0.72)", mt: 0.75 }}>
                Vente enregistree le {formatDate(vente.date)} et modifiee le{" "}
                {formatDate(vente.upd_date)}
              </Typography>
            </Box>

            <Stack
              direction="row"
              spacing={1.25}
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              <Button
                variant="outlined"
                startIcon={<ArrowBackRounded />}
                onClick={() => navigate("/ventes")}
                sx={{
                  minWidth: { xs: "100%", sm: 168 },
                  height: 52,
                  borderRadius: "16px",
                  fontWeight: 800,
                  textTransform: "none",
                  color: "white",
                  borderColor: "rgba(255,255,255,0.24)",
                }}
              >
                Retour
              </Button>
              <Button
                variant="contained"
                startIcon={<EditRounded />}
                onClick={() => navigate(`/ventes/${vente.id}/modifier`)}
                sx={{
                  minWidth: { xs: "100%", sm: 168 },
                  height: 52,
                  borderRadius: "16px",
                  fontWeight: 800,
                  textTransform: "none",
                  color: "#0f172a",
                  backgroundColor: "white",
                }}
              >
                Modifier
              </Button>
              <Button
                variant="outlined"
                startIcon={<DeleteOutlineRounded />}
                onClick={() => setDeleteModal({ open: true, loading: false })}
                sx={{
                  minWidth: { xs: "100%", sm: 168 },
                  height: 52,
                  borderRadius: "16px",
                  fontWeight: 800,
                  textTransform: "none",
                  color: "white",
                  borderColor: "rgba(255,255,255,0.24)",
                }}
              >
                Supprimer
              </Button>
            </Stack>
          </Stack>
        </Paper>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(2, minmax(0, 1fr))",
              xl: "repeat(4, minmax(0, 1fr))",
            },
            gap: 2,
            mb: 3,
          }}
        >
          <DetailCard
            title="Client"
            value={client?.nom_prenom || vente.clientId || "-"}
            accent="#2563eb"
          />
          <DetailCard
            title="Saisi par"
            value={vente.userId || "-"}
            accent="#0f766e"
          />
          <DetailCard
            title="Articles"
            value={vente.venteArticles.length}
            accent="#7c3aed"
          />
          <DetailCard
            title="Total TTC"
            value={formatCurrency(totals.totalTTC)}
            accent="#db2777"
          />
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg: "minmax(0, 1.35fr) minmax(320px, 0.85fr)",
            },
            gap: 3,
            alignItems: "start",
          }}
        >
          <Paper elevation={0} sx={{ ...panelSx, p: 3 }}>
            <SectionHeader eyebrow="Document" title="Informations generales" />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, minmax(0, 1fr))",
                },
                gap: 2,
              }}
            >
              <DetailCard
                title="Vente"
                value={`#${vente.id}`}
                accent="#2563eb"
              />
              <DetailCard
                title="Date de vente"
                value={formatDate(vente.date)}
                accent="#0f766e"
              />
              <DetailCard
                title="Derniere mise a jour"
                value={formatDate(vente.upd_date)}
                accent="#7c3aed"
              />
              <DetailCard
                title="Client"
                value={client?.nom_prenom || vente.clientId || "-"}
                accent="#db2777"
              />
            </Box>

            <Box
              sx={{
                mt: 2.5,
                p: 2,
                borderRadius: 3,
                backgroundColor: "#f8fafc",
                border: "1px solid #e2e8f0",
              }}
            >
              <Typography sx={{ color: "#64748b", fontSize: "0.82rem" }}>
                Reference utilisateur
              </Typography>
              <Typography sx={{ fontWeight: 800, color: "#0f172a", mt: 0.5 }}>
                {vente.userId || "-"}
              </Typography>
            </Box>
          </Paper>

          <Paper elevation={0} sx={{ ...panelSx, p: 3 }}>
            <SectionHeader eyebrow="Resume" title="Totalisation" />

            <Card
              elevation={0}
              sx={{
                borderRadius: "20px",
                border: "1px solid rgba(148,163,184,0.18)",
                background:
                  "linear-gradient(145deg, rgba(16,185,129,0.06), rgba(5,150,105,0.04))",
              }}
            >
              <Box
                sx={{
                  height: 100,
                  background:
                    "linear-gradient(135deg, #10b981 0%, #059669 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ReceiptRounded
                  sx={{ fontSize: 48, color: "white", opacity: 0.8 }}
                />
              </Box>
              <CardContent sx={{ p: 2.5, textAlign: "center" }}>
                <Typography
                  sx={{
                    color: "#64748b",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    fontSize: "0.8rem",
                    mb: 0.5,
                  }}
                >
                  Total TTC
                </Typography>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 900, color: "#0f172a" }}
                >
                  {formatCurrency(totals.totalTTC)}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  mt={1}
                >
                  {vente.venteArticles.length} article(s) vendus
                </Typography>
              </CardContent>
            </Card>

            <Box
              sx={{
                mt: 2.5,
                p: 2,
                borderRadius: 3,
                backgroundColor: "#fff",
                border: "1px solid #e2e8f0",
              }}
            >
              <Typography sx={{ color: "#64748b", fontSize: "0.82rem" }}>
                Client
              </Typography>
              <Typography sx={{ fontWeight: 800, color: "#0f172a", mt: 0.5 }}>
                {client?.nom_prenom || vente.clientId || "-"}
              </Typography>
              <Typography sx={{ color: "#64748b", fontSize: "0.8rem", mt: 0.2 }}>
                {client?.phone || "-"}
              </Typography>
            </Box>
          </Paper>
        </Box>

        <Paper elevation={0} sx={{ ...panelSx, p: 3, mt: 3 }}>
          <SectionHeader eyebrow="Contenu" title="Lignes de vente" />
          <Table sx={{ minWidth: 960 }}>
            <TableHead sx={{ backgroundColor: "rgba(248, 250, 252, 0.8)" }}>
              <TableRow>
                <TableCell sx={colHeaderSx}>Article</TableCell>
                <TableCell sx={colHeaderSx}>Qte</TableCell>
                <TableCell sx={colHeaderSx}>Prix HT</TableCell>
                <TableCell sx={colHeaderSx}>TVA</TableCell>
                <TableCell sx={colHeaderSx}>Remise</TableCell>
                <TableCell sx={colHeaderSx}>Marge</TableCell>
                <TableCell sx={colHeaderSx}>Total TTC</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {vente.venteArticles.map((line, index) => {
                const article = articleMap.get(String(line.articleId));
                const totalTTC = line.total_ttc ?? getLineTotal(line);
                return (
                  <TableRow key={`${line.articleId}-${index}`}>
                    <TableCell>
                      <Typography sx={{ fontWeight: 800, color: "#0f172a" }}>
                        {article
                          ? article.designation
                          : `Article #${line.articleId || "-"}`}
                      </Typography>
                      {article?.categorie && (
                        <Typography
                          sx={{ color: "#64748b", fontSize: "0.8rem" }}
                        >
                          {article.categorie}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>{line.qte}</TableCell>
                    <TableCell>{formatCurrency(line.prix_ht)}</TableCell>
                    <TableCell>{line.tva}%</TableCell>
                    <TableCell>{formatCurrency(line.remise)}</TableCell>
                    <TableCell>{formatCurrency(line.marge)}</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>
                      {formatCurrency(totalTTC)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Paper>
      </Box>

      <ConfirmModal
        open={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, loading: false })}
        onConfirm={handleDelete}
        title="Supprimer vente"
        message={`Voulez-vous supprimer la vente #${vente.id} ?`}
        confirmLabel={deleteModal.loading ? "Suppression..." : "Supprimer"}
        cancelLabel="Annuler"
        severity="error"
      />
    </Box>
  );
}

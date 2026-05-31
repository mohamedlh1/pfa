import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowBackRounded,
  DeleteOutlineRounded,
  EditRounded,
  LocalShippingRounded,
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

const normalizeReception = (reception) => ({
  ...reception,
  id: reception.id,
  userId: reception.userId || "",
  fournisseurId: reception.fournisseurId || "",
  numero_facture: reception.numero_facture || "",
  date: reception.date || "",
  upd_date: reception.upd_date || "",
  receptionArticles: Array.isArray(reception.receptionArticles)
    ? reception.receptionArticles
    : [],
});

const normalizeArticle = (article) => ({
  id: article.id,
  designation: article.designation || "",
  categorie: article.categorie || "",
});

const normalizeSupplier = (supplier) => ({
  id: supplier.id,
  nom_so: supplier.nom_so || "",
  ville: supplier.ville || "",
  phone_so: supplier.phone_so || "",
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
  return Number(line.prix_ht || 0) * Number(line.qte || 0);
}

export default function ReceptionDetailPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const showSnackbar = useAppStore((state) => state.showSnackbar);

  const [loading, setLoading] = useState(true);
  const [reception, setReception] = useState(null);
  const [supplier, setSupplier] = useState(null);
  const [articles, setArticles] = useState([]);
  const [error, setError] = useState("");
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    loading: false,
  });

  useEffect(() => {
    const loadReception = async () => {
      try {
        setLoading(true);

        const detailResponse = await api.get(endpoints.receptions.detail(id));
        const detailData = normalizeReception(detailResponse.data || {});

        const requests = [
          api.get(endpoints.fournisseurs.detail(detailData.fournisseurId)),
          api.get(endpoints.produits.list, { params: { page: 0, size: 500 } }),
        ];

        const [supplierResponse, articlesResponse] =
          await Promise.all(requests);

        setReception(detailData);
        setSupplier(normalizeSupplier(supplierResponse.data || {}));
        setArticles(
          (articlesResponse.data?.content || []).map(normalizeArticle),
        );
      } catch (requestError) {
        const message = getErrorMessage(
          requestError,
          "Impossible de charger la reception.",
        );
        setError(message);
        showSnackbar(message, "error");
      } finally {
        setLoading(false);
      }
    };

    loadReception();
  }, [id, showSnackbar]);

  const articleMap = useMemo(
    () => new Map(articles.map((article) => [String(article.id), article])),
    [articles],
  );

  const totalHt = useMemo(
    () =>
      reception?.receptionArticles?.reduce(
        (sum, line) => sum + getLineTotal(line),
        0,
      ) || 0,
    [reception],
  );

  const handleDelete = async () => {
    if (!reception) return;

    setDeleteModal((previous) => ({ ...previous, loading: true }));
    try {
      const response = await api.delete(
        endpoints.receptions.delete(reception.id),
      );
      showSnackbar(
        response.data || "Bon de reception supprime avec succes",
        "success",
      );
      setDeleteModal({ open: false, loading: false });
      navigate("/receptions");
    } catch (deleteError) {
      setDeleteModal((previous) => ({ ...previous, loading: false }));
      showSnackbar(
        getErrorMessage(deleteError, "Impossible de supprimer la reception."),
        "error",
      );
    }
  };

  if (loading) {
    return <LoadingSpinner message="Chargement du bon de reception..." />;
  }

  if (error || !reception) {
    return (
      <Alert severity="error" sx={{ borderRadius: 3 }}>
        {error || "Reception introuvable."}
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
                icon={<LocalShippingRounded />}
                label="Detail reception"
                sx={{
                  mb: 1.5,
                  color: "#d1fae5",
                  backgroundColor: "rgba(255,255,255,0.10)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  fontWeight: 800,
                }}
              />
              <Typography variant="h4" sx={{ fontWeight: 900, color: "white" }}>
                {reception.numero_facture || `Reception #${reception.id}`}
              </Typography>
              <Typography sx={{ color: "rgba(255,255,255,0.72)", mt: 0.75 }}>
                Reception enregistree le {formatDate(reception.date)} et
                modifiee le {formatDate(reception.upd_date)}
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
                onClick={() => navigate("/receptions")}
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
                onClick={() => navigate(`/receptions/${reception.id}/modifier`)}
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
            title="Fournisseur"
            value={supplier?.nom_so || reception.fournisseurId || "-"}
            accent="#2563eb"
          />
          <DetailCard
            title="Saisi par"
            value={reception.userId || "-"}
            accent="#0f766e"
          />
          <DetailCard
            title="Articles"
            value={reception.receptionArticles.length}
            accent="#7c3aed"
          />
          <DetailCard
            title="Total HT"
            value={formatCurrency(totalHt)}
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
                title="Numero de facture"
                value={reception.numero_facture || "-"}
                accent="#2563eb"
              />
              <DetailCard
                title="Date de reception"
                value={formatDate(reception.date)}
                accent="#0f766e"
              />
              {/* <DetailCard
                title="Derniere mise a jour"
                value={formatDateTime(reception.upd_date)}
                accent="#7c3aed"
              /> */}
              <DetailCard
                title="Fournisseur"
                value={supplier?.nom_so || reception.fournisseurId || "-"}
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
                {reception.userId || "-"}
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
                  Total HT estimé
                </Typography>
                <Typography
                  variant="h4"
                  sx={{ fontWeight: 900, color: "#0f172a" }}
                >
                  {formatCurrency(totalHt)}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  mt={1}
                >
                  {reception.receptionArticles.length} article(s) réceptionnés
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
                Fournisseur
              </Typography>
              <Typography sx={{ fontWeight: 800, color: "#0f172a", mt: 0.5 }}>
                {supplier?.nom_so || reception.fournisseurId || "-"}
              </Typography>
              <Typography
                sx={{ color: "#64748b", fontSize: "0.8rem", mt: 0.2 }}
              >
                {supplier?.ville || "-"}
              </Typography>
            </Box>
          </Paper>
        </Box>

        <Paper elevation={0} sx={{ ...panelSx, p: 3, mt: 3 }}>
          <SectionHeader eyebrow="Contenu" title="Lignes de reception" />
          <Table sx={{ minWidth: 960 }}>
            <TableHead sx={{ backgroundColor: "rgba(248, 250, 252, 0.8)" }}>
              <TableRow>
                <TableCell sx={colHeaderSx}>Article</TableCell>
                <TableCell sx={colHeaderSx}>Qte</TableCell>
                <TableCell sx={colHeaderSx}>Prix HT</TableCell>
                <TableCell sx={colHeaderSx}>TVA</TableCell>
                <TableCell sx={colHeaderSx}>Remise</TableCell>
                <TableCell sx={colHeaderSx}>Marge</TableCell>
                <TableCell sx={colHeaderSx}>Total ligne</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {reception.receptionArticles.map((line, index) => {
                const article = articleMap.get(String(line.articleId));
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
                    <TableCell>{line.remise}%</TableCell>
                    <TableCell>{line.marge}%</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>
                      {formatCurrency(getLineTotal(line))}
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
        title="Supprimer reception"
        message={`Voulez-vous supprimer le bon de reception ${reception.numero_facture || `#${reception.id}`} ?`}
        confirmLabel={deleteModal.loading ? "Suppression..." : "Supprimer"}
        cancelLabel="Annuler"
        severity="error"
      />
    </Box>
  );
}

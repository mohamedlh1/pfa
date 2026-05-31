import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AddRounded,
  ArrowBackRounded,
  DeleteOutlineRounded,
  SaveRounded,
} from "@mui/icons-material";
import {
  Autocomplete,
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { LoadingSpinner } from "../../components/shared";
import api, { endpoints } from "../../services/api";
import useAppStore from "../../hooks/useAppStore";
import { formatCurrency } from "../../utils/formatters";

const panelSx = {
  borderRadius: "28px",
  border: "1px solid rgba(148, 163, 184, 0.16)",
  background:
    "linear-gradient(180deg, rgba(255,255,255,0.98), rgba(248,250,252,0.96))",
  boxShadow: "0 20px 48px rgba(15, 23, 42, 0.08)",
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    minHeight: 48,
    borderRadius: "14px",
    backgroundColor: "#ffffff",
  },
};

const topButtonSx = {
  minWidth: { xs: "100%", sm: 168 },
  height: 52,
  borderRadius: "16px",
  fontWeight: 800,
  textTransform: "none",
};

const backButtonSx = {
  minWidth: "auto",
  height: 40,
  px: 1.5,
  borderRadius: "12px",
  fontWeight: 800,
  textTransform: "none",
  color: "white",
  borderColor: "rgba(255,255,255,0.24)",
  backgroundColor: "rgba(255,255,255,0.06)",
  "&:hover": {
    borderColor: "rgba(255,255,255,0.34)",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
};

const createEmptyLine = () => ({
  articleId: "",
  qte: 1,
  prix_ht: "",
  tva: 0,
  remise: 0,
  marge: 0,
});

const createEmptyForm = () => ({
  clientId: "",
  date: new Date().toISOString().slice(0, 10),
  venteArticles: [createEmptyLine()],
});

const TVA_OPTIONS = [0, 3, 7, 13, 19, 21];

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const normalizeClient = (client) => ({
  id: client.id,
  nom_prenom: client.nom_prenom || "",
  phone: client.phone || "",
  email: client.email || "",
});

const normalizeArticle = (article) => ({
  id: article.id,
  designation: article.designation || "",
  prix_ht: article.prix_ht ?? 0,
  tva: article.tva ?? 0,
  marge: article.marge ?? 0,
  remise: article.remise ?? 0,
  qte: article.qte ?? 0,
  categorie: article.categorie || "",
});

const computeAutoPriceHt = (article) => {
  const basePrice = Number(article?.prix_ht || 0);
  const remise = Number(article?.remise || 0);
  const marge = Number(article?.marge || 0);
  const adjusted = basePrice * (1 - remise / 100) * (1 + marge / 100);
  return Number(adjusted.toFixed(2));
};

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

function computeLineTotals(line) {
  const unitPrice = Number(line.prix_ht || 0);
  const qty = Number(line.qte || 0);
  const remise = Number(line.remise || 0);
  const tva = Number(line.tva || 0);

  const totalHT = unitPrice * qty;
  const totalTVA = totalHT * (tva / 100);
  const totalTTC = totalHT + totalTVA - remise;

  return { totalHT, totalTVA, totalTTC };
}

export default function VenteFormPage({ mode = "create" }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const showSnackbar = useAppStore((state) => state.showSnackbar);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(createEmptyForm());
  const [clients, setClients] = useState([]);
  const [articles, setArticles] = useState([]);
  const [formError, setFormError] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [lineErrors, setLineErrors] = useState([]);

  const isEdit = mode === "edit";

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        const requests = [
          api.get(endpoints.clients.list, { params: { page: 0, size: 300 } }),
          api.get(endpoints.produits.list, { params: { page: 0, size: 500 } }),
        ];

        if (isEdit && id) {
          requests.push(api.get(endpoints.ventes.edit(id)));
        }

        const responses = await Promise.all(requests);
        const clientsResponse = responses[0]?.data || {};
        const articlesResponse = responses[1]?.data || {};

        setClients((clientsResponse.content || []).map(normalizeClient));
        setArticles((articlesResponse.content || []).map(normalizeArticle));

        if (isEdit && id) {
          const venteData = responses[2]?.data || {};
          const venteArticles = (venteData.venteArticles || []).map((line) => ({
            articleId: line.articleId ? String(line.articleId) : "",
            qte: line.qte ?? 1,
            prix_ht: line.prix_ht ?? "",
            tva: line.tva ?? 0,
            remise: line.remise ?? 0,
            marge: line.marge ?? 0,
          }));

          setForm({
            clientId: venteData.clientId ? String(venteData.clientId) : "",
            date: venteData.date || new Date().toISOString().slice(0, 10),
            venteArticles:
              venteArticles.length > 0 ? venteArticles : [createEmptyLine()],
          });
        }
      } catch (error) {
        showSnackbar(
          getErrorMessage(
            error,
            isEdit
              ? "Impossible de charger la vente."
              : "Impossible de charger le formulaire.",
          ),
          "error",
        );
        navigate("/ventes");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, isEdit, navigate, showSnackbar]);

  const clientMap = useMemo(
    () => new Map(clients.map((client) => [String(client.id), client])),
    [clients],
  );

  const articleMap = useMemo(
    () => new Map(articles.map((article) => [String(article.id), article])),
    [articles],
  );

  const selectedClient = clientMap.get(String(form.clientId)) || null;

  const totals = useMemo(() => {
    let totalHT = 0;
    let totalTVA = 0;
    let totalRemiseAmount = 0;
    let totalTTC = 0;

    form.venteArticles.forEach((line) => {
      const { totalHT: lineHT, totalTVA: lineTVA, totalTTC: lineTTC } =
        computeLineTotals(line);
      totalHT += lineHT;
      totalTVA += lineTVA;
      totalRemiseAmount += Number(line.remise || 0);
      totalTTC += lineTTC;
    });

    return {
      totalHT,
      totalTVA,
      totalRemiseAmount,
      totalTTC,
    };
  }, [form.venteArticles]);

  const lineCount = form.venteArticles.length;

  const handleFieldChange = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setFormErrors((previous) => ({ ...previous, [field]: "" }));
    if (formError) {
      setFormError("");
    }
  };

  const handleLineChange = (index, field, value) => {
    setForm((previous) => {
      const nextLines = [...previous.venteArticles];
      nextLines[index] = {
        ...nextLines[index],
        [field]: value,
      };
      return { ...previous, venteArticles: nextLines };
    });

    setLineErrors((previous) => {
      const nextErrors = [...previous];
      if (!nextErrors[index]) {
        nextErrors[index] = {};
      }
      nextErrors[index] = { ...nextErrors[index], [field]: "" };
      return nextErrors;
    });

    if (formError) {
      setFormError("");
    }
  };

  const handleClientChange = (_event, option) => {
    setForm((previous) => ({
      ...previous,
      clientId: option ? String(option.id) : "",
    }));
    setFormErrors((previous) => ({ ...previous, clientId: "" }));
  };

  const handleArticleChange = (index, option) => {
    const currentLine = form.venteArticles[index] || createEmptyLine();
    const nextLine = option
      ? {
          ...currentLine,
          articleId: String(option.id),
          prix_ht: computeAutoPriceHt(option),
          tva: option.tva ?? currentLine.tva ?? 0,
          remise: option.remise ?? currentLine.remise ?? 0,
          marge: option.marge ?? currentLine.marge ?? 0,
        }
      : {
          ...currentLine,
          articleId: "",
        };

    setForm((previous) => {
      const nextLines = [...previous.venteArticles];
      nextLines[index] = nextLine;
      return { ...previous, venteArticles: nextLines };
    });

    setLineErrors((previous) => {
      const nextErrors = [...previous];
      if (!nextErrors[index]) {
        nextErrors[index] = {};
      }
      nextErrors[index] = { ...nextErrors[index], articleId: "" };
      return nextErrors;
    });
  };

  const addArticleLine = () => {
    setForm((previous) => ({
      ...previous,
      venteArticles: [...previous.venteArticles, createEmptyLine()],
    }));
    setLineErrors((previous) => [...previous, {}]);
  };

  const removeArticleLine = (index) => {
    setForm((previous) => ({
      ...previous,
      venteArticles: previous.venteArticles.filter(
        (_, current) => current !== index,
      ),
    }));
    setLineErrors((previous) =>
      previous.filter((_, current) => current !== index),
    );
  };

  const validateForm = () => {
    const nextErrors = {};
    const nextLineErrors = form.venteArticles.map(() => ({}));

    if (!form.clientId) {
      nextErrors.clientId = "Le client est obligatoire.";
    }

    if (!form.date) {
      nextErrors.date = "La date est obligatoire.";
    }

    if (form.venteArticles.length === 0) {
      nextErrors.venteArticles = "Ajoutez au moins un article.";
    }

    form.venteArticles.forEach((line, index) => {
      if (!line.articleId) {
        nextLineErrors[index].articleId = "L'article est obligatoire.";
      }

      if (!line.qte || Number(line.qte) <= 0) {
        nextLineErrors[index].qte = "La quantite doit etre superieure a zero.";
      }

      if (line.prix_ht === "" || Number.isNaN(Number(line.prix_ht))) {
        nextLineErrors[index].prix_ht = "Le prix HT est obligatoire.";
      }

      if (line.tva === "" || Number.isNaN(Number(line.tva))) {
        nextLineErrors[index].tva = "La TVA est obligatoire.";
      }

      if (line.remise === "" || Number.isNaN(Number(line.remise))) {
        nextLineErrors[index].remise = "La remise est obligatoire.";
      }

      if (line.marge === "" || Number.isNaN(Number(line.marge))) {
        nextLineErrors[index].marge = "La marge est obligatoire.";
      }
    });

    setFormErrors(nextErrors);
    setLineErrors(nextLineErrors);

    return (
      Object.keys(nextErrors).length === 0 &&
      nextLineErrors.every((lineError) => Object.keys(lineError).length === 0)
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!validateForm()) {
      showSnackbar("Veuillez corriger les erreurs du formulaire.", "error");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        clientId: Number(form.clientId),
        date: form.date,
        venteArticles: form.venteArticles.map((line) => {
          const { totalTTC } = computeLineTotals(line);
          return {
            articleId: Number(line.articleId),
            qte: Number(line.qte),
            prix_ht: Number(line.prix_ht),
            tva: Number(line.tva),
            remise: Number(line.remise),
            marge: Number(line.marge),
            total_ttc: totalTTC,
          };
        }),
      };

      const response = isEdit
        ? await api.put(endpoints.ventes.update(id), payload)
        : await api.post(endpoints.ventes.create, payload);

      showSnackbar(
        response?.data?.message ||
          (isEdit ? "Vente modifiee avec succes." : "Vente ajoutee avec succes."),
        "success",
      );
      navigate("/ventes");
    } catch (error) {
      showSnackbar(
        getErrorMessage(error, "Impossible d'enregistrer la vente."),
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const renderArticleOptionLabel = (article) => article?.designation ?? "";

  if (loading) {
    return (
      <LoadingSpinner
        message={
          isEdit
            ? "Chargement de la vente..."
            : "Preparation du formulaire de vente..."
        }
      />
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
            <Box sx={{ width: "100%" }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "flex-start",
                  mb: 1.25,
                }}
              >
                <Button
                  variant="outlined"
                  startIcon={<ArrowBackRounded />}
                  onClick={() => navigate("/ventes")}
                  sx={backButtonSx}
                >
                  Retour
                </Button>
              </Box>

              <Chip
                icon={<AddRounded />}
                label={isEdit ? "Modifier la vente" : "Nouvelle vente"}
                sx={{
                  mb: 1.5,
                  color: "#d1fae5",
                  backgroundColor: "rgba(255,255,255,0.10)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  fontWeight: 800,
                }}
              />
              <Typography variant="h4" sx={{ fontWeight: 900, color: "white" }}>
                {isEdit ? "Editer une vente" : "Creer une vente"}
              </Typography>
            </Box>
          </Stack>
        </Paper>

        <form id="vente-form" onSubmit={handleSubmit}>
          <Stack spacing={3}>
            <Paper elevation={0} sx={{ ...panelSx, p: 3 }}>
              <SectionHeader eyebrow="Document" title="Informations de vente" />

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "1fr 1fr",
                    md: "repeat(4, 1fr)",
                  },
                  gap: 2.25,
                }}
              >
                <Autocomplete
                  options={clients}
                  value={selectedClient}
                  onChange={handleClientChange}
                  getOptionLabel={(option) =>
                    option
                      ? `${option.nom_prenom}${option.phone ? ` • ${option.phone}` : ""}`
                      : ""
                  }
                  isOptionEqualToValue={(option, value) =>
                    String(option?.id ?? "") === String(value?.id ?? "")
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Client"
                      error={Boolean(formErrors.clientId)}
                      helperText={formErrors.clientId}
                      sx={inputSx}
                    />
                  )}
                />

                <TextField
                  label="Date de vente"
                  type="date"
                  value={form.date}
                  onChange={(event) => handleFieldChange("date", event.target.value)}
                  error={Boolean(formErrors.date)}
                  helperText={formErrors.date}
                  sx={inputSx}
                  InputLabelProps={{ shrink: true }}
                />

                <TextField label="Nombre d'articles" value={lineCount} disabled sx={inputSx} />

                <TextField
                  label="Total TTC"
                  value={formatCurrency(totals.totalTTC)}
                  disabled
                  sx={inputSx}
                />
              </Box>
            </Paper>

            <Paper elevation={0} sx={{ ...panelSx, p: 3 }}>
              <Box
                sx={{
                  mb: 2.5,
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: { xs: "stretch", sm: "center" },
                  justifyContent: "space-between",
                  gap: 1.5,
                }}
              >
                <SectionHeader eyebrow="Contenu" title="Articles vendus" />
                <Button
                  variant="outlined"
                  startIcon={<AddRounded />}
                  onClick={addArticleLine}
                  size="small"
                  sx={{
                    alignSelf: { xs: "flex-start", sm: "center" },
                    height: 38,
                    minWidth: "fit-content",
                    px: 1.6,
                    borderRadius: "12px",
                    fontWeight: 700,
                    fontSize: "0.82rem",
                    textTransform: "none",
                    color: "#059669",
                    borderColor: "rgba(16,185,129,0.28)",
                    bgcolor: "rgba(16,185,129,0.06)",
                    "&:hover": {
                      bgcolor: "rgba(16,185,129,0.10)",
                      borderColor: "rgba(16,185,129,0.42)",
                    },
                  }}
                >
                  Ajouter
                </Button>
              </Box>

              {formErrors.venteArticles && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {formErrors.venteArticles}
                </Alert>
              )}

              <TableContainer
                component={Paper}
                variant="outlined"
                sx={{ borderRadius: "16px", overflow: "hidden" }}
              >
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ backgroundColor: "#f1f5f9" }}>
                      <TableCell sx={{ fontWeight: 800 }}>Article</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        Qte
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        Prix HT
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        TVA (%)
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        Remise
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        Marge
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        Total HT
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        Total TTC
                      </TableCell>
                      <TableCell align="center" sx={{ fontWeight: 800 }}>
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {form.venteArticles.map((line, index) => {
                      const selectedArticle =
                        articleMap.get(String(line.articleId)) || null;
                      const { totalHT, totalTTC } = computeLineTotals(line);

                      return (
                        <TableRow
                          key={`${index}-${line.articleId || "empty"}`}
                          hover
                          sx={{
                            "&:last-child td, &:last-child th": { border: 0 },
                          }}
                        >
                          <TableCell sx={{ minWidth: 220 }}>
                            <Autocomplete
                              options={articles}
                              value={selectedArticle}
                              onChange={(_event, option) =>
                                handleArticleChange(index, option)
                              }
                              getOptionLabel={renderArticleOptionLabel}
                              isOptionEqualToValue={(option, value) =>
                                String(option?.id ?? "") ===
                                String(value?.id ?? "")
                              }
                              size="small"
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="Article"
                                  error={Boolean(lineErrors[index]?.articleId)}
                                  helperText={lineErrors[index]?.articleId}
                                />
                              )}
                            />
                          </TableCell>

                          <TableCell align="right" sx={{ width: 90 }}>
                            <TextField
                              type="number"
                              size="small"
                              value={line.qte}
                              onChange={(event) =>
                                handleLineChange(index, "qte", event.target.value)
                              }
                              error={Boolean(lineErrors[index]?.qte)}
                              helperText={lineErrors[index]?.qte}
                              inputProps={{ style: { textAlign: "right" } }}
                            />
                          </TableCell>

                          <TableCell align="right" sx={{ width: 140 }}>
                            <TextField
                              type="number"
                              size="small"
                              value={line.prix_ht}
                              onChange={(event) =>
                                handleLineChange(
                                  index,
                                  "prix_ht",
                                  event.target.value,
                                )
                              }
                              error={Boolean(lineErrors[index]?.prix_ht)}
                              helperText={lineErrors[index]?.prix_ht}
                              inputProps={{ style: { textAlign: "right" } }}
                            />
                          </TableCell>

                          <TableCell align="right" sx={{ width: 100 }}>
                            <TextField
                              select
                              size="small"
                              value={line.tva}
                              onChange={(event) =>
                                handleLineChange(index, "tva", event.target.value)
                              }
                              error={Boolean(lineErrors[index]?.tva)}
                              helperText={lineErrors[index]?.tva}
                              inputProps={{ style: { textAlign: "right" } }}
                            >
                              {TVA_OPTIONS.map((value) => (
                                <MenuItem key={value} value={value}>
                                  {value}%
                                </MenuItem>
                              ))}
                            </TextField>
                          </TableCell>

                          <TableCell align="right" sx={{ width: 120 }}>
                            <TextField
                              type="number"
                              size="small"
                              value={line.remise}
                              onChange={(event) =>
                                handleLineChange(
                                  index,
                                  "remise",
                                  event.target.value,
                                )
                              }
                              error={Boolean(lineErrors[index]?.remise)}
                              helperText={lineErrors[index]?.remise}
                              inputProps={{ style: { textAlign: "right" } }}
                            />
                          </TableCell>

                          <TableCell align="right" sx={{ width: 110 }}>
                            <TextField
                              type="number"
                              size="small"
                              value={line.marge}
                              onChange={(event) =>
                                handleLineChange(
                                  index,
                                  "marge",
                                  event.target.value,
                                )
                              }
                              error={Boolean(lineErrors[index]?.marge)}
                              helperText={lineErrors[index]?.marge}
                              inputProps={{ style: { textAlign: "right" } }}
                            />
                          </TableCell>

                          <TableCell align="right">
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 700, color: "#0f172a" }}
                            >
                              {formatCurrency(totalHT)}
                            </Typography>
                          </TableCell>

                          <TableCell align="right">
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 700, color: "#059669" }}
                            >
                              {formatCurrency(totalTTC)}
                            </Typography>
                          </TableCell>

                          <TableCell align="center">
                            <IconButton
                              onClick={() => removeArticleLine(index)}
                              disabled={form.venteArticles.length === 1}
                              sx={{
                                color:
                                  form.venteArticles.length === 1
                                    ? "#94a3b8"
                                    : "#ef4444",
                                bgcolor:
                                  form.venteArticles.length === 1
                                    ? "rgba(148,163,184,0.08)"
                                    : "rgba(239,68,68,0.1)",
                              }}
                              size="small"
                            >
                              <DeleteOutlineRounded fontSize="small" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>

            <Paper elevation={0} sx={{ ...panelSx, p: 3 }}>
              <SectionHeader eyebrow="Resume" title="Totalisation" />

              <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid item xs={6} sm={3}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#64748b",
                      fontWeight: 700,
                      textTransform: "uppercase",
                    }}
                  >
                    Total HT
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 900 }}>
                    {formatCurrency(totals.totalHT)}
                  </Typography>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#64748b",
                      fontWeight: 700,
                      textTransform: "uppercase",
                    }}
                  >
                    Total remise
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 900 }}>
                    {formatCurrency(totals.totalRemiseAmount)}
                  </Typography>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#64748b",
                      fontWeight: 700,
                      textTransform: "uppercase",
                    }}
                  >
                    Total TVA
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 900 }}>
                    {formatCurrency(totals.totalTVA)}
                  </Typography>
                </Grid>
                <Grid item xs={6} sm={3}>
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#64748b",
                      fontWeight: 700,
                      textTransform: "uppercase",
                    }}
                  >
                    Total TTC
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{ fontWeight: 900, color: "#059669" }}
                  >
                    {formatCurrency(totals.totalTTC)}
                  </Typography>
                </Grid>
              </Grid>

              <Box sx={{ borderTop: "1px solid #e2e8f0", pt: 2.5 }}>
                <Typography variant="body2" sx={{ color: "#64748b", mb: 1 }}>
                  {lineCount} article(s) dans cette vente
                  {selectedClient && (
                    <>
                      {" "}
                      • Client : {selectedClient.nom_prenom}
                      {selectedClient.phone && ` (${selectedClient.phone})`}
                    </>
                  )}
                </Typography>

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth
                  startIcon={<SaveRounded />}
                  disabled={saving}
                  sx={{
                    mt: 2,
                    height: 52,
                    borderRadius: "16px",
                    fontWeight: 800,
                    textTransform: "none",
                    background:
                      "linear-gradient(135deg, #0f172a 0%, #10b981 100%)",
                  }}
                >
                  {isEdit ? "Mettre a jour" : "Valider la vente"}
                </Button>
              </Box>
            </Paper>
          </Stack>
        </form>
      </Box>
    </Box>
  );
}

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
  TableRow,
  TextField,
  Typography,
  Grid,
  Alert,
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
  fournisseurId: "",
  numero_facture: "",
  date: new Date().toISOString().slice(0, 10),
  receptionArticles: [createEmptyLine()],
});

const TVA_OPTIONS = [0, 3, 7, 13, 19, 21];

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const normalizeSupplier = (supplier) => ({
  id: supplier.id,
  nom_so: supplier.nom_so || "",
  phone_so: supplier.phone_so || "",
  ville: supplier.ville || "",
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

/** Compute per‑line totals after discount and tax */
function computeLineTotals(line) {
  const unitPrice = Number(line.prix_ht || 0);
  const qty = Number(line.qte || 0);
  const remise = Number(line.remise || 0);
  const tva = Number(line.tva || 0);

  const discountedUnitPrice = unitPrice * (1 - remise / 100);
  const totalHT = discountedUnitPrice * qty;
  const totalTTC = totalHT * (1 + tva / 100);

  return { totalHT, totalTTC };
}

export default function ReceptionFormPage({ mode = "create" }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const showSnackbar = useAppStore((state) => state.showSnackbar);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(createEmptyForm());
  const [suppliers, setSuppliers] = useState([]);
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
          api.get(endpoints.fournisseurs.list, {
            params: { page: 0, size: 300 },
          }),
          api.get(endpoints.produits.list, { params: { page: 0, size: 500 } }),
        ];

        if (isEdit && id) {
          requests.push(api.get(endpoints.receptions.edit(id)));
        }

        const responses = await Promise.all(requests);
        const suppliersResponse = responses[0]?.data || {};
        const articlesResponse = responses[1]?.data || {};

        setSuppliers((suppliersResponse.content || []).map(normalizeSupplier));
        setArticles((articlesResponse.content || []).map(normalizeArticle));

        if (isEdit && id) {
          const receptionData = responses[2]?.data || {};
          const receptionArticles = (receptionData.receptionArticles || []).map(
            (line) => ({
              articleId: line.articleId || "",
              qte: line.qte ?? 1,
              prix_ht: line.prix_ht ?? "",
              tva: line.tva ?? 0,
              remise: line.remise ?? 0,
              marge: line.marge ?? 0,
            }),
          );

          setForm({
            fournisseurId: receptionData.fournisseurId
              ? String(receptionData.fournisseurId)
              : "",
            numero_facture: receptionData.numero_facture || "",
            date: receptionData.date || new Date().toISOString().slice(0, 10),
            receptionArticles:
              receptionArticles.length > 0
                ? receptionArticles
                : [createEmptyLine()],
          });
        }
      } catch (error) {
        showSnackbar(
          getErrorMessage(
            error,
            isEdit
              ? "Impossible de charger la réception."
              : "Impossible de charger le formulaire.",
          ),
          "error",
        );
        navigate("/receptions");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, isEdit, navigate, showSnackbar]);

  const supplierMap = useMemo(
    () => new Map(suppliers.map((supplier) => [String(supplier.id), supplier])),
    [suppliers],
  );

  const articleMap = useMemo(
    () => new Map(articles.map((article) => [String(article.id), article])),
    [articles],
  );

  const selectedSupplier = supplierMap.get(String(form.fournisseurId)) || null;

  /** Overall totals across all lines */
  const totals = useMemo(() => {
    let totalHT = 0;
    let totalTTC = 0;
    let totalRemiseAmount = 0;

    form.receptionArticles.forEach((line) => {
      const unitPrice = Number(line.prix_ht || 0);
      const qty = Number(line.qte || 0);
      const remise = Number(line.remise || 0);
      const tva = Number(line.tva || 0);

      const discountedUnitPrice = unitPrice * (1 - remise / 100);
      const lineHT = discountedUnitPrice * qty;
      const lineTTC = lineHT * (1 + tva / 100);

      const originalLineHT = unitPrice * qty;
      const lineRemiseAmount = originalLineHT - lineHT;

      totalHT += lineHT;
      totalTTC += lineTTC;
      totalRemiseAmount += lineRemiseAmount;
    });

    return {
      totalHT,
      totalTTC,
      totalTVA: totalTTC - totalHT,
      totalRemiseAmount,
    };
  }, [form.receptionArticles]);

  const lineCount = form.receptionArticles.length;

  const handleFieldChange = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setFormErrors((previous) => ({ ...previous, [field]: "" }));
    if (formError) {
      setFormError("");
    }
  };

  const handleLineChange = (index, field, value) => {
    setForm((previous) => {
      const nextLines = [...previous.receptionArticles];
      nextLines[index] = {
        ...nextLines[index],
        [field]: value,
      };
      return { ...previous, receptionArticles: nextLines };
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

  const handleSupplierChange = (_event, option) => {
    setForm((previous) => ({
      ...previous,
      fournisseurId: option ? String(option.id) : "",
    }));
    setFormErrors((previous) => ({ ...previous, fournisseurId: "" }));
  };

  const handleArticleChange = (index, option) => {
    const currentLine = form.receptionArticles[index] || createEmptyLine();
    const nextLine = option
      ? {
          ...currentLine,
          articleId: String(option.id),
          prix_ht: option.prix_ht ?? currentLine.prix_ht ?? "",
          tva: option.tva ?? currentLine.tva ?? 0,
          remise: option.remise ?? currentLine.remise ?? 0,
          marge: option.marge ?? currentLine.marge ?? 0,
        }
      : {
          ...currentLine,
          articleId: "",
        };

    setForm((previous) => {
      const nextLines = [...previous.receptionArticles];
      nextLines[index] = nextLine;
      return { ...previous, receptionArticles: nextLines };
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
      receptionArticles: [...previous.receptionArticles, createEmptyLine()],
    }));
    setLineErrors((previous) => [...previous, {}]);
  };

  const removeArticleLine = (index) => {
    setForm((previous) => ({
      ...previous,
      receptionArticles: previous.receptionArticles.filter(
        (_, current) => current !== index,
      ),
    }));
    setLineErrors((previous) =>
      previous.filter((_, current) => current !== index),
    );
  };

  const validateForm = () => {
    const nextErrors = {};
    const nextLineErrors = form.receptionArticles.map(() => ({}));

    if (!form.fournisseurId) {
      nextErrors.fournisseurId = "Le fournisseur est obligatoire.";
    }

    if (!form.numero_facture.trim()) {
      nextErrors.numero_facture = "Le numéro de facture est obligatoire.";
    }

    if (!form.date) {
      nextErrors.date = "La date est obligatoire.";
    }

    if (form.receptionArticles.length === 0) {
      nextErrors.receptionArticles = "Ajoutez au moins un article.";
    }

    form.receptionArticles.forEach((line, index) => {
      if (!line.articleId) {
        nextLineErrors[index].articleId = "L'article est obligatoire.";
      }

      if (!line.qte || Number(line.qte) <= 0) {
        nextLineErrors[index].qte = "La quantité doit être supérieure à zéro.";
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
        fournisseurId: Number(form.fournisseurId),
        numero_facture: form.numero_facture.trim(),
        date: form.date,
        receptionArticles: form.receptionArticles.map((line) => ({
          articleId: Number(line.articleId),
          qte: Number(line.qte),
          prix_ht: Number(line.prix_ht),
          tva: Number(line.tva),
          remise: Number(line.remise),
          marge: Number(line.marge),
        })),
      };

      const response = isEdit
        ? await api.put(endpoints.receptions.update(id), payload)
        : await api.post(endpoints.receptions.create, payload);

      showSnackbar(
        response?.data?.message ||
          (isEdit
            ? "Bon de réception modifié avec succès."
            : "Bon de réception ajouté avec succès."),
        "success",
      );
      navigate("/receptions");
    } catch (error) {
      showSnackbar(
        getErrorMessage(error, "Impossible d'enregistrer la réception."),
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  // Article label without category
  const renderArticleOptionLabel = (article) => article?.designation ?? "";

  if (loading) {
    return (
      <LoadingSpinner
        message={
          isEdit
            ? "Chargement de la réception..."
            : "Préparation du formulaire de réception..."
        }
      />
    );
  }

  return (
    <Box sx={{ minHeight: "100%", pb: 5 }}>
      <Box sx={{ maxWidth: 1380, mx: "auto" }}>
        {/* Header */}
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
                  onClick={() => navigate("/receptions")}
                  sx={backButtonSx}
                >
                  Retour
                </Button>
              </Box>

              <Chip
                icon={<AddRounded />}
                label={isEdit ? "Modifier la réception" : "Nouvelle réception"}
                sx={{
                  mb: 1.5,
                  color: "#d1fae5",
                  backgroundColor: "rgba(255,255,255,0.10)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  fontWeight: 800,
                }}
              />
              <Typography variant="h4" sx={{ fontWeight: 900, color: "white" }}>
                {isEdit
                  ? "Éditer un bon de réception"
                  : "Créer un bon de réception"}
              </Typography>
            </Box>
          </Stack>
        </Paper>

        <form id="reception-form" onSubmit={handleSubmit}>
          <Stack spacing={3}>
            {/* Reception info fields */}
            <Paper elevation={0} sx={{ ...panelSx, p: 3 }}>
              <SectionHeader
                eyebrow="Document"
                title="Informations de réception"
              />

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
                  options={suppliers}
                  value={selectedSupplier}
                  onChange={handleSupplierChange}
                  getOptionLabel={(option) =>
                    option
                      ? `${option.nom_so}${option.ville ? ` • ${option.ville}` : ""}`
                      : ""
                  }
                  isOptionEqualToValue={(option, value) =>
                    String(option?.id ?? "") === String(value?.id ?? "")
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Fournisseur"
                      error={Boolean(formErrors.fournisseurId)}
                      helperText={formErrors.fournisseurId}
                      sx={inputSx}
                    />
                  )}
                />

                <TextField
                  label="N° Facture / BL"
                  value={form.numero_facture}
                  onChange={(event) =>
                    handleFieldChange("numero_facture", event.target.value)
                  }
                  error={Boolean(formErrors.numero_facture)}
                  helperText={formErrors.numero_facture}
                  sx={inputSx}
                />

                <TextField
                  label="Date de réception"
                  type="date"
                  value={form.date}
                  onChange={(event) =>
                    handleFieldChange("date", event.target.value)
                  }
                  error={Boolean(formErrors.date)}
                  helperText={formErrors.date}
                  sx={inputSx}
                  InputLabelProps={{ shrink: true }}
                />

                <TextField
                  label="Nombre d'articles"
                  value={lineCount}
                  disabled
                  sx={inputSx}
                />
              </Box>
            </Paper>

            {/* Articles table */}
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
                <SectionHeader
                  eyebrow="Contenu"
                  title="Articles réceptionnés"
                />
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

              {formErrors.receptionArticles && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {formErrors.receptionArticles}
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
                        Qté
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        Prix HT unit.
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        Remise (%)
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        TVA (%)
                      </TableCell>
                      <TableCell align="right" sx={{ fontWeight: 800 }}>
                        Marge (%)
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
                    {form.receptionArticles.map((line, index) => {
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
                          {/* Article Autocomplete */}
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

                          {/* Qte */}
                          <TableCell align="right" sx={{ width: 90 }}>
                            <TextField
                              type="number"
                              size="small"
                              value={line.qte}
                              onChange={(event) =>
                                handleLineChange(
                                  index,
                                  "qte",
                                  event.target.value,
                                )
                              }
                              error={Boolean(lineErrors[index]?.qte)}
                              helperText={lineErrors[index]?.qte}
                              inputProps={{ style: { textAlign: "right" } }}
                            />
                          </TableCell>

                          {/* Prix HT unit. */}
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

                          {/* Remise (%) */}
                          <TableCell align="right" sx={{ width: 110 }}>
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

                          {/* TVA (%) */}
                          <TableCell align="right" sx={{ width: 100 }}>
                            <TextField
                              select
                              size="small"
                              value={line.tva}
                              onChange={(event) =>
                                handleLineChange(
                                  index,
                                  "tva",
                                  event.target.value,
                                )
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

                          {/* Marge (%) */}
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

                          {/* Total HT (read-only) */}
                          <TableCell align="right">
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 700, color: "#0f172a" }}
                            >
                              {formatCurrency(totalHT)}
                            </Typography>
                          </TableCell>

                          {/* Total TTC (read-only) */}
                          <TableCell align="right">
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 700, color: "#059669" }}
                            >
                              {formatCurrency(totalTTC)}
                            </Typography>
                          </TableCell>

                          {/* Actions */}
                          <TableCell align="center">
                            <IconButton
                              onClick={() => removeArticleLine(index)}
                              disabled={form.receptionArticles.length === 1}
                              sx={{
                                color:
                                  form.receptionArticles.length === 1
                                    ? "#94a3b8"
                                    : "#ef4444",
                                bgcolor:
                                  form.receptionArticles.length === 1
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

            {/* Totals and submit */}
            <Paper elevation={0} sx={{ ...panelSx, p: 3 }}>
              <SectionHeader eyebrow="Résumé" title="Totalisation" />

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
                  {lineCount} article(s) dans ce bon
                  {selectedSupplier && (
                    <>
                      {" "}
                      • Fournisseur : {selectedSupplier.nom_so}
                      {selectedSupplier.ville && ` (${selectedSupplier.ville})`}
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
                  {isEdit ? "Mettre à jour" : "Valider la réception"}
                </Button>
              </Box>
            </Paper>
          </Stack>
        </form>
      </Box>
    </Box>
  );
}

import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowBackRounded,
  CategoryRounded,
  CollectionsRounded,
  SaveRounded,
  SellRounded,
  TuneRounded,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import {
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { LoadingSpinner } from "../../components/shared";
import api, { endpoints } from "../../services/api";
import { formatCurrency } from "../../utils/formatters";
import useAppStore from "../../hooks/useAppStore";
import { flattenCategoryTree } from "../../utils/categoryTree";

const createEmptyForm = () => ({
  designation: "",
  categorieId: "",
  prix_ht: "",
  tva: 0,
  marge: "",
  prix_ttc: "",
});

const panelSx = {
  borderRadius: "28px",
  border: "1px solid rgba(148, 163, 184, 0.16)",
  background:
    "linear-gradient(180deg, rgba(255,255,255,0.98), rgba(248,250,252,0.96))",
  boxShadow: "0 20px 48px rgba(15, 23, 42, 0.08)",
};

const inputSx = {
  "& .MuiOutlinedInput-root": {
    minHeight: 56,
    borderRadius: "16px",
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

const sideButtonSx = {
  width: "100%",
  height: 52,
  borderRadius: "16px",
  fontWeight: 800,
  textTransform: "none",
};

function SectionHeader({ eyebrow, title, description }) {
  return (
    <Box>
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
      {description ? (
        <Typography sx={{ color: "#64748b", mt: 0.75, maxWidth: 720 }}>
          {description}
        </Typography>
      ) : null}
    </Box>
  );
}

function FormPanel({ eyebrow, title, description, children }) {
  return (
    <Paper elevation={0} sx={{ ...panelSx, p: { xs: 2.5, md: 3 } }}>
      <Stack spacing={2.5}>
        <SectionHeader
          eyebrow={eyebrow}
          title={title}
          description={description}
        />
        {children}
      </Stack>
    </Paper>
  );
}

function QuickStat({ icon, label, value, accent }) {
  return (
    <Box
      sx={{
        p: 1.6,
        borderRadius: "18px",
        border: `1px solid ${alpha(accent, 0.16)}`,
        backgroundColor: alpha(accent, 0.06),
      }}
    >
      <Stack direction="row" spacing={1.15} alignItems="center">
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: "14px",
            display: "grid",
            placeItems: "center",
            backgroundColor: alpha(accent, 0.12),
            color: accent,
            flexShrink: 0,
          }}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ color: "#64748b", fontSize: "0.82rem" }}>
            {label}
          </Typography>
          <Typography sx={{ color: "#0f172a", fontWeight: 800 }}>
            {value}
          </Typography>
        </Box>
      </Stack>
    </Box>
  );
}

const calculateTtc = (prixHt, tva) => {
  const ht = Number(prixHt);
  const vat = Number(tva);

  if (!Number.isFinite(ht)) {
    return 0;
  }

  return ht * (1 + (Number.isFinite(vat) ? vat : 0) / 100);
};

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.validationErrors?.designation ||
  error?.response?.data?.validationErrors?.categorieId ||
  fallback;

export default function ProductFormPage({ mode }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const showSnackbar = useAppStore((state) => state.showSnackbar);
  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(createEmptyForm());

  const isEdit = mode === "edit";

  useEffect(() => {
    const loadPageData = async () => {
      try {
        setLoading(true);
        const [categoriesResponse, productResponse] = await Promise.all([
          api.get(endpoints.categories.list),
          isEdit
            ? api.get(endpoints.produits.detail(id))
            : Promise.resolve(null),
        ]);

        setCategories(categoriesResponse.data || []);

        if (productResponse) {
          const data = productResponse.data || {};
          setForm({
            designation: data.designation || "",
            categorieId: data.categorieId ? String(data.categorieId) : "",
            prix_ht: data.prix_ht ?? "",
            tva: data.tva ?? 19,
            marge: data.marge ?? "",
            prix_ttc: data.prix_ttc ?? "",
          });
        }
      } catch (error) {
        showSnackbar(
          getErrorMessage(
            error,
            "Impossible de charger le formulaire article.",
          ),
          "error",
        );
        navigate("/produits");
      } finally {
        setLoading(false);
      }
    };

    loadPageData();
  }, [id, isEdit, navigate, showSnackbar]);

  const flatCategories = useMemo(
    () => flattenCategoryTree(categories),
    [categories],
  );

  const selectedCategory = useMemo(
    () =>
      flatCategories.find((item) => item.id === Number(form.categorieId)) ||
      null,
    [flatCategories, form.categorieId],
  );

  const calculatedTtc = useMemo(
    () => calculateTtc(form.prix_ht, form.tva),
    [form.prix_ht, form.tva],
  );
  const previewTtc =
    form.prix_ttc === "" ? calculatedTtc : Number(form.prix_ttc);

  const handleChange = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.designation.trim()) {
      showSnackbar("La designation du produit est requise.", "error");
      return;
    }

    if (!form.categorieId) {
      showSnackbar("La categorie est requise.", "error");
      return;
    }

    if (form.prix_ht === "" || Number(form.prix_ht) <= 0) {
      showSnackbar("Le prix HT doit etre superieur a zero.", "error");
      return;
    }

    if (form.marge === "" || Number(form.marge) <= 0) {
      showSnackbar("La marge doit etre superieure a zero.", "error");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        designation: form.designation.trim(),
        prix_ht: Number(form.prix_ht),
        tva: Number(form.tva) || 0,
        marge: Number(form.marge),
        prix_ttc: form.prix_ttc === "" ? 0 : Number(form.prix_ttc),
        categorieId: Number(form.categorieId),
      };

      if (isEdit) {
        await api.put(endpoints.produits.update(id), payload);
        showSnackbar("Produit mis a jour avec succes.", "success");
      } else {
        await api.post(endpoints.produits.create, payload);
        showSnackbar("Produit cree avec succes.", "success");
      }

      navigate("/produits");
    } catch (error) {
      showSnackbar(
        getErrorMessage(error, "Impossible d'enregistrer le produit."),
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Chargement du formulaire produit..." />;
  }

  return (
    <Box sx={{ minHeight: "100%" }}>
      <Box sx={{ maxWidth: 1380, mx: "auto" }}>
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

          <Stack
            direction={{ xs: "column", lg: "row" }}
            spacing={2.5}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", lg: "center" }}
            sx={{ position: "relative" }}
          >
            <Box sx={{ maxWidth: 820 }}>
              <Chip
                icon={<CollectionsRounded />}
                label={isEdit ? "Edition article" : "Nouvel article"}
                sx={{
                  mb: 1.5,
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
                Formulaire article
              </Typography>
            </Box>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.25}
              sx={{ width: { xs: "100%", lg: "auto" } }}
            ></Stack>
          </Stack>
        </Paper>

        <form id="product-form" onSubmit={handleSubmit}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                lg: "minmax(0, 1.65fr) minmax(320px, 0.95fr)",
              },
              gap: 3,
              alignItems: "start",
            }}
          >
            <Box>
              <Stack spacing={3}>
                <FormPanel eyebrow="Identite" title="Informations de base">
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr",
                        md: "repeat(2, minmax(0, 1fr))",
                      },
                      gap: 2.25,
                    }}
                  >
                    <TextField
                      label="Designation"
                      value={form.designation}
                      onChange={(event) =>
                        handleChange("designation", event.target.value)
                      }
                      fullWidth
                      required
                      sx={inputSx}
                    />

                    <Autocomplete
                      options={flatCategories}
                      value={selectedCategory}
                      onChange={(_event, value) =>
                        handleChange(
                          "categorieId",
                          value ? String(value.id) : "",
                        )
                      }
                      getOptionLabel={(option) => option.path}
                      isOptionEqualToValue={(option, value) =>
                        option.id === value.id
                      }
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
                          placeholder="Choisir une categorie"
                          required
                          sx={inputSx}
                        />
                      )}
                    />
                  </Box>
                </FormPanel>

                <FormPanel eyebrow="Tarification" title="Valeurs commerciales">
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr",
                        md: "repeat(2, minmax(0, 1fr))",
                      },
                      gap: 2.25,
                    }}
                  >
                    <TextField
                      label="Prix HT"
                      type="number"
                      value={form.prix_ht}
                      onChange={(event) =>
                        handleChange("prix_ht", event.target.value)
                      }
                      fullWidth
                      required
                      inputProps={{ min: 0, step: "0.001" }}
                      sx={inputSx}
                    />

                    <TextField
                      select
                      label="TVA (%)"
                      value={form.tva}
                      onChange={(event) =>
                        handleChange("tva", Number(event.target.value))
                      }
                      fullWidth
                      sx={inputSx}
                    >
                      {[0, 3, 7, 13, 19, 21].map((rate) => (
                        <MenuItem key={rate} value={rate}>
                          {rate} %
                        </MenuItem>
                      ))}
                    </TextField>

                    <TextField
                      label="Marge"
                      type="number"
                      value={form.marge}
                      onChange={(event) =>
                        handleChange("marge", event.target.value)
                      }
                      fullWidth
                      required
                      helperText="Champ requis par le backend."
                      inputProps={{ min: 0, step: "0.001" }}
                      sx={inputSx}
                    />
                  </Box>
                </FormPanel>
              </Stack>
            </Box>

            <Box>
              <Stack
                spacing={3}
                sx={{ position: { lg: "sticky" }, top: { lg: 24 } }}
              >
                <FormPanel eyebrow="Apercu" title="Fiche rapide">
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: "24px",
                      overflow: "hidden",
                      border: "1px solid rgba(148,163,184,0.18)",
                      background:
                        "linear-gradient(145deg, rgba(14,165,233,0.10), rgba(99,102,241,0.08))",
                    }}
                  >
                    <CardContent sx={{ p: 2.5 }}>
                      <Stack spacing={1.25}>
                        <Typography
                          variant="h6"
                          sx={{ fontWeight: 900, color: "#0f172a" }}
                        >
                          {form.designation || "Designation de l'article"}
                        </Typography>
                        <Chip
                          icon={<CategoryRounded />}
                          label={selectedCategory?.path || "Categorie"}
                          sx={{
                            borderRadius: 999,
                            fontWeight: 700,
                            backgroundColor: alpha("#2563eb", 0.12),
                            color: "#1d4ed8",
                          }}
                        />

                        <Stack
                          direction="row"
                          spacing={1}
                          flexWrap="wrap"
                          useFlexGap
                        >
                          <Chip
                            label={`HT ${formatCurrency(form.prix_ht || 0)}`}
                            sx={{ borderRadius: 999, fontWeight: 700 }}
                          />
                          <Chip
                            label={`TVA ${form.tva || 0}%`}
                            sx={{ borderRadius: 999, fontWeight: 700 }}
                          />
                        </Stack>
                      </Stack>
                    </CardContent>
                  </Card>

                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, 1fr)",
                        lg: "1fr",
                      },
                      gap: 1.25,
                    }}
                  >
                    <QuickStat
                      icon={<SellRounded />}
                      label="Prix TTC"
                      value={formatCurrency(previewTtc)}
                      accent="#2563eb"
                    />
                    <QuickStat
                      icon={<TuneRounded />}
                      label="Marge"
                      value={form.marge ? `${form.marge}%` : "0%"}
                      accent="#0f766e"
                    />
                  </Box>
                </FormPanel>

                <FormPanel eyebrow="Actions" title="Enregistrer">
                  <Stack spacing={1.25}>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={<SaveRounded />}
                      disabled={saving}
                      sx={{
                        ...sideButtonSx,
                        background:
                          "linear-gradient(135deg, #0f172a 0%, #2563eb 100%)",
                        boxShadow: "0 18px 34px rgba(37, 99, 235, 0.24)",
                      }}
                    >
                      {isEdit ? "Enregistrer" : "Creer l'article"}
                    </Button>
                    <Button
                      type="button"
                      variant="outlined"
                      onClick={() => navigate("/produits")}
                      sx={{
                        ...sideButtonSx,
                        borderColor: "rgba(148, 163, 184, 0.28)",
                        color: "#475569",
                      }}
                    >
                      Annuler
                    </Button>
                  </Stack>
                </FormPanel>
              </Stack>
            </Box>
          </Box>
        </form>
      </Box>
    </Box>
  );
}

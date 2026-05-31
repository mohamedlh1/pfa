import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowBackRounded,
  EmailRounded,
  HomeRounded,
  LocalShippingRounded,
  PersonRounded,
  PhoneRounded,
  SaveRounded,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { LoadingSpinner } from "../../components/shared";
import api, { endpoints } from "../../services/api";
import useAppStore from "../../hooks/useAppStore";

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

const textareaSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "18px",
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

function getInitials(name = "") {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "F";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const createEmptyForm = () => ({
  nom_res: "",
  phone_res: "",
  nom_so: "",
  phone_so: "",
  email: "",
  adresse: "",
  ville: "",
});

export default function FournisseurFormPage({ mode = "create" }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const showSnackbar = useAppStore((state) => state.showSnackbar);
  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(createEmptyForm());

  const isEdit = mode === "edit";

  useEffect(() => {
    const loadSupplier = async () => {
      if (!isEdit) return;

      try {
        setLoading(true);
        const response = await api.get(endpoints.fournisseurs.detail(id));
        const data = response.data || {};
        setForm({
          nom_res: data.nom_res || "",
          phone_res: data.phone_res || "",
          nom_so: data.nom_so || "",
          phone_so: data.phone_so || "",
          email: data.email || "",
          adresse: data.adresse || "",
          ville: data.ville || "",
        });
      } catch (error) {
        showSnackbar(
          getErrorMessage(error, "Impossible de charger le fournisseur."),
          "error",
        );
        navigate("/fournisseurs");
      } finally {
        setLoading(false);
      }
    };

    loadSupplier();
  }, [id, isEdit, navigate, showSnackbar]);

  const displayName = useMemo(
    () => form.nom_so.trim() || "Nouveau fournisseur",
    [form.nom_so],
  );

  const handleChange = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.nom_so.trim()) {
      showSnackbar("Le nom du fournisseur est requis.", "error");
      return;
    }

    if (!form.phone_so.trim()) {
      showSnackbar("Le telephone du fournisseur est requis.", "error");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        nom_res: form.nom_res.trim() || null,
        phone_res: form.phone_res.trim() || null,
        nom_so: form.nom_so.trim(),
        phone_so: form.phone_so.trim(),
        email: form.email.trim() || null,
        adresse: form.adresse.trim() || null,
        ville: form.ville.trim() || null,
      };

      if (isEdit) {
        await api.put(endpoints.fournisseurs.update(id), payload);
        showSnackbar("Fournisseur mis a jour avec succes.", "success");
      } else {
        await api.post(endpoints.fournisseurs.create, payload);
        showSnackbar("Fournisseur cree avec succes.", "success");
      }

      navigate("/fournisseurs");
    } catch (error) {
      showSnackbar(
        getErrorMessage(error, "Impossible d'enregistrer le fournisseur."),
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Chargement du formulaire fournisseur..." />;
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
                label={isEdit ? "Edition fournisseur" : "Nouveau fournisseur"}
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
                Fiche fournisseur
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
                variant="outlined"
                startIcon={<ArrowBackRounded />}
                onClick={() => navigate("/fournisseurs")}
                sx={{
                  ...topButtonSx,
                  color: "#ffffff",
                  borderColor: "rgba(255,255,255,0.24)",
                  "&:hover": { borderColor: "rgba(255,255,255,0.36)" },
                }}
              >
                Retour
              </Button>
            </Box>
          </Box>
        </Paper>

        <form id="fournisseur-form" onSubmit={handleSubmit}>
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
                <FormPanel
                  eyebrow="Societe"
                  title="Informations du fournisseur"
                >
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
                      label="Nom societe"
                      value={form.nom_so}
                      onChange={(event) =>
                        handleChange("nom_so", event.target.value)
                      }
                      fullWidth
                      required
                      sx={inputSx}
                      placeholder="Ex: Global Supply"
                    />

                    <TextField
                      label="Telephone societe"
                      value={form.phone_so}
                      onChange={(event) =>
                        handleChange("phone_so", event.target.value)
                      }
                      fullWidth
                      required
                      sx={inputSx}
                      placeholder="Ex: +216 XX XXX XXX"
                    />

                    <TextField
                      label="Nom responsable"
                      value={form.nom_res}
                      onChange={(event) =>
                        handleChange("nom_res", event.target.value)
                      }
                      fullWidth
                      sx={inputSx}
                      placeholder="Ex: Ahmed Ben Ali"
                    />

                    <TextField
                      label="Telephone responsable"
                      value={form.phone_res}
                      onChange={(event) =>
                        handleChange("phone_res", event.target.value)
                      }
                      fullWidth
                      sx={inputSx}
                      placeholder="Ex: +216 XX XXX XXX"
                    />
                  </Box>
                </FormPanel>

                <FormPanel
                  eyebrow="Coordonnees"
                  title="Contact et localisation"
                >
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
                      label="Email"
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        handleChange("email", event.target.value)
                      }
                      fullWidth
                      sx={inputSx}
                      placeholder="Ex: contact@fournisseur.com"
                    />

                    <TextField
                      label="Ville"
                      value={form.ville}
                      onChange={(event) =>
                        handleChange("ville", event.target.value)
                      }
                      fullWidth
                      sx={inputSx}
                      placeholder="Ex: Tunis"
                    />

                    <Box sx={{ gridColumn: { md: "span 2" } }}>
                      <TextField
                        label="Adresse"
                        value={form.adresse}
                        onChange={(event) =>
                          handleChange("adresse", event.target.value)
                        }
                        fullWidth
                        multiline
                        rows={4}
                        sx={textareaSx}
                        placeholder="Adresse complete du fournisseur"
                      />
                    </Box>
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
                          {displayName}
                        </Typography>
                        <Chip
                          icon={<LocalShippingRounded />}
                          label={form.ville || "Ville"}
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
                            label={form.phone_so || "Telephone societe"}
                            sx={{ borderRadius: 999, fontWeight: 700 }}
                          />
                          <Chip
                            label={form.phone_res || "Telephone responsable"}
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
                      icon={<PhoneRounded />}
                      label="Societe"
                      value={form.phone_so || "-"}
                      accent="#2563eb"
                    />
                    <QuickStat
                      icon={<EmailRounded />}
                      label="Email"
                      value={form.email || "-"}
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
                      {isEdit ? "Enregistrer" : "Creer le fournisseur"}
                    </Button>
                    <Button
                      type="button"
                      variant="outlined"
                      onClick={() => navigate("/fournisseurs")}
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

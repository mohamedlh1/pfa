import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowBackRounded,
  EmailRounded,
  HomeRounded,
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
  if (parts.length === 0) return "C";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const createEmptyForm = () => ({
  nom_prenom: "",
  phone: "",
  email: "",
  adresse: "",
});

export default function ClientFormPage({ mode = "create" }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const showSnackbar = useAppStore((state) => state.showSnackbar);
  const [loading, setLoading] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(createEmptyForm());

  const isEdit = mode === "edit";

  useEffect(() => {
    const loadClient = async () => {
      if (!isEdit) return;

      try {
        setLoading(true);
        const response = await api.get(endpoints.clients.detail(id));
        const data = response.data || {};
        setForm({
          nom_prenom: data.nom_prenom || "",
          phone: data.phone || "",
          email: data.email || "",
          adresse: data.adresse || "",
        });
      } catch (error) {
        showSnackbar(
          getErrorMessage(error, "Impossible de charger le client."),
          "error",
        );
        navigate("/clients");
      } finally {
        setLoading(false);
      }
    };

    loadClient();
  }, [id, isEdit, navigate, showSnackbar]);

  const fullName = useMemo(
    () => form.nom_prenom.trim() || "Nouveau client",
    [form.nom_prenom],
  );

  const handleChange = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.nom_prenom.trim()) {
      showSnackbar("Le nom et prenom sont obligatoires.", "error");
      return;
    }

    if (!form.phone.trim()) {
      showSnackbar("Le telephone est obligatoire.", "error");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        nom_prenom: form.nom_prenom.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        adresse: form.adresse.trim() || null,
      };

      if (isEdit) {
        await api.put(endpoints.clients.update(id), payload);
        showSnackbar("Client mis a jour avec succes.", "success");
      } else {
        await api.post(endpoints.clients.create, payload);
        showSnackbar("Client cree avec succes.", "success");
      }

      navigate("/clients");
    } catch (error) {
      showSnackbar(
        getErrorMessage(error, "Impossible d'enregistrer le client."),
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Chargement du formulaire client..." />;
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
                label={isEdit ? "Edition client" : "Nouveau client"}
                sx={{
                  mb: 1.5,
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
                Fiche client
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
                onClick={() => navigate("/clients")}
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

        <form id="client-form" onSubmit={handleSubmit}>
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
                <FormPanel eyebrow="Identite" title="Informations personnelles">
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: {
                        xs: "1fr",
                        sm: "repeat(2, minmax(0, 1fr))",
                      },
                      gap: 2.25,
                    }}
                  >
                    <Box sx={{ gridColumn: { sm: "span 2" } }}>
                      <TextField
                        label="Nom et prenom"
                        value={form.nom_prenom}
                        onChange={(e) =>
                          handleChange("nom_prenom", e.target.value)
                        }
                        fullWidth
                        required
                        sx={inputSx}
                        placeholder="Ex: John Doe"
                      />
                    </Box>

                    <TextField
                      label="Telephone"
                      value={form.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      fullWidth
                      required
                      sx={inputSx}
                      placeholder="Ex: +216 XX XXX XXX"
                    />

                    <TextField
                      label="Adresse email"
                      type="email"
                      value={form.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      fullWidth
                      sx={inputSx}
                      placeholder="Ex: client@email.com"
                    />
                  </Box>
                </FormPanel>

                <FormPanel eyebrow="Localisation" title="Coordonnees postales">
                  <TextField
                    label="Adresse complete"
                    value={form.adresse}
                    onChange={(e) => handleChange("adresse", e.target.value)}
                    fullWidth
                    multiline
                    rows={4}
                    sx={textareaSx}
                    placeholder="Saisissez l'adresse complete du client ici..."
                  />
                </FormPanel>
              </Stack>
            </Box>

            <Box>
              <Stack
                spacing={3}
                sx={{ position: { lg: "sticky" }, top: { lg: 24 } }}
              >
                <FormPanel eyebrow="Apercu" title="Profil client">
                  <Card
                    elevation={0}
                    sx={{
                      borderRadius: "24px",
                      overflow: "hidden",
                      border: "1px solid rgba(148,163,184,0.18)",
                      background:
                        "linear-gradient(145deg, rgba(99,102,241,0.06), rgba(168,85,247,0.04))",
                    }}
                  >
                    <Box
                      sx={{
                        height: 140,
                        background:
                          "linear-gradient(135deg, #4f46e5 0%, #a855f7 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Box
                        sx={{
                          width: 80,
                          height: 80,
                          borderRadius: "50%",
                          backgroundColor: "#ffffff",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                          mt: 8,
                        }}
                      >
                        <Typography
                          variant="h4"
                          sx={{ fontWeight: 900, color: "#4f46e5" }}
                        >
                          {getInitials(form.nom_prenom)}
                        </Typography>
                      </Box>
                    </Box>
                    <CardContent sx={{ p: 2.5, pt: 6, textAlign: "center" }}>
                      <Stack spacing={1.5}>
                        <Typography
                          variant="h6"
                          sx={{ fontWeight: 900, color: "#0f172a" }}
                        >
                          {fullName}
                        </Typography>

                        <Stack
                          direction="column"
                          spacing={1}
                          alignItems="center"
                        >
                          {form.phone ? (
                            <Chip
                              icon={<PhoneRounded fontSize="small" />}
                              label={form.phone}
                              size="small"
                              sx={{
                                fontWeight: 700,
                                backgroundColor: alpha("#4f46e5", 0.1),
                                color: "#4f46e5",
                              }}
                            />
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              Aucun telephone renseigne
                            </Typography>
                          )}

                          {form.email ? (
                            <Chip
                              icon={<EmailRounded fontSize="small" />}
                              label={form.email}
                              size="small"
                              sx={{ fontWeight: 600 }}
                            />
                          ) : null}

                          {form.adresse ? (
                            <Chip
                              icon={<HomeRounded fontSize="small" />}
                              label="Adresse renseignee"
                              size="small"
                              sx={{ fontWeight: 600 }}
                            />
                          ) : null}
                        </Stack>
                      </Stack>
                    </CardContent>
                  </Card>
                </FormPanel>

                <FormPanel eyebrow="Resume" title="Infos rapides">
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
                      label="Telephone"
                      value={form.phone || "-"}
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
                          "linear-gradient(135deg, #0f172a 0%, #4f46e5 100%)",
                        boxShadow: "0 18px 34px rgba(79, 70, 229, 0.24)",
                      }}
                    >
                      {isEdit ? "Enregistrer" : "Creer le client"}
                    </Button>
                    <Button
                      type="button"
                      variant="outlined"
                      onClick={() => navigate("/clients")}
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

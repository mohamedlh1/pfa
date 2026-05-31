import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CircularProgress,
  Fade,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
  keyframes,
} from "@mui/material";
import {
  ArrowForwardRounded,
  LockOutlined,
  PersonOutlineRounded,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../hooks/useAuthStore";
import useAppStore from "../../hooks/useAppStore";

const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(24px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const logoFloat = keyframes`
  0%, 100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-10px) scale(1.02);
  }
`;

const ringPulse = keyframes`
  0% {
    transform: scale(0.92);
    opacity: 0.18;
  }
  70% {
    transform: scale(1.08);
    opacity: 0.34;
  }
  100% {
    transform: scale(1.14);
    opacity: 0;
  }
`;

const fieldStyles = {
  "& .MuiOutlinedInput-root": {
    borderRadius: 3,
    backgroundColor: "rgba(248, 250, 252, 0.88)",
    transition: "all 0.25s ease",
    "& fieldset": {
      borderColor: "rgba(148, 163, 184, 0.30)",
    },
    "&:hover fieldset": {
      borderColor: "rgba(30, 64, 175, 0.32)",
    },
    "&.Mui-focused": {
      backgroundColor: "#ffffff",
      boxShadow: "0 0 0 4px rgba(37, 99, 235, 0.10)",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#2563eb",
    },
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#1d4ed8",
    fontWeight: 600,
  },
};

const LoginPage = () => {
  const navigate = useNavigate();
  const {
    login,
    isAuthenticated,
    error: authError,
    clearError,
  } = useAuthStore();
  const showSnackbar = useAppStore((state) => state.showSnackbar);

  const [form, setForm] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({ identifier: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    clearError?.();
    const clearTimer = window.setTimeout(() => setLoginError(""), 0);
    return () => window.clearTimeout(clearTimer);
  }, [clearError]);

  const validate = () => {
    const nextErrors = { identifier: "", password: "" };
    let valid = true;

    if (!form.identifier.trim()) {
      nextErrors.identifier = "L'email ou le username est requis";
      valid = false;
    }

    if (!form.password.trim()) {
      nextErrors.password = "Le mot de passe est requis";
      valid = false;
    }

    setErrors(nextErrors);
    return valid;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }

    if (loginError) {
      setLoginError("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) {
      return;
    }

    setLoading(true);
    setLoginError("");

    try {
      await login(form.identifier, form.password);
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Identifiants incorrects.";
      setLoginError(message);
      showSnackbar(message, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        position: "relative",
        overflow: "hidden",
        px: { xs: 2, sm: 3 },
        py: { xs: 3, sm: 5 },
        background: `
          radial-gradient(circle at top left, rgba(56, 189, 248, 0.18), transparent 24%),
          radial-gradient(circle at bottom right, rgba(59, 130, 246, 0.22), transparent 20%),
          linear-gradient(145deg, #07101d 0%, #0f1d36 45%, #11294a 100%)
        `,
      }}
    >
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(125deg, rgba(255,255,255,0.05) 0%, transparent 28%, rgba(255,255,255,0.02) 58%, transparent 100%)",
          pointerEvents: "none",
        }}
      />

      <Box
        sx={{
          position: "absolute",
          top: { xs: -110, md: -150 },
          left: { xs: -60, md: 20 },
          width: { xs: 220, md: 340 },
          height: { xs: 220, md: 340 },
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(37, 99, 235, 0.28), rgba(37, 99, 235, 0) 70%)",
          filter: "blur(10px)",
        }}
      />

      <Card
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 460,
          p: { xs: 2.5, sm: 3 },
          borderRadius: { xs: 5, sm: 6 },
          border: "1px solid rgba(255,255,255,0.16)",
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.95) 0%, rgba(248,250,252,0.92) 100%)",
          boxShadow: "0 30px 90px rgba(2, 6, 23, 0.38)",
          backdropFilter: "blur(18px)",
          position: "relative",
          overflow: "visible",
          animation: `${fadeInUp} 0.8s ease both`,
        }}
      >
        <Stack spacing={3.2}>
          <Box
            sx={{
              position: "relative",
              display: "grid",
              placeItems: "center",
              pt: 1,
              pb: 0.5,
            }}
          >
            <Box
              sx={{
                position: "absolute",
                width: { xs: 190, sm: 240, md: 270 },
                height: { xs: 190, sm: 240, md: 270 },
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(59,130,246,0.24), rgba(59,130,246,0) 70%)",
                animation: `${ringPulse} 2.8s ease-out infinite`,
              }}
            />
            <Box
              sx={{
                position: "absolute",
                width: { xs: 225, sm: 285, md: 320 },
                height: { xs: 225, sm: 285, md: 320 },
                borderRadius: "50%",
                border: "1px solid rgba(37, 99, 235, 0.12)",
                animation: `${ringPulse} 3.4s ease-out 0.6s infinite`,
              }}
            />
            <Box
              component="img"
              src="/logo.png"
              alt="Logo"
              sx={{
                width: { xs: 190, sm: 240, md: 280 },
                height: "auto",
                position: "relative",
                zIndex: 1,
                filter: "drop-shadow(0 22px 38px rgba(37, 99, 235, 0.22))",
                animation: `${logoFloat} 4.6s ease-in-out infinite`,
                userSelect: "none",
              }}
            />
          </Box>

          <Typography
            align="center"
            sx={{
              fontSize: { xs: "1.7rem", sm: "1.95rem" },
              fontWeight: 900,
              letterSpacing: "-0.04em",
              color: "#0f172a",
            }}
          >
            Connexion
          </Typography>

          {(loginError || authError) && (
            <Fade in>
              <Alert
                severity="error"
                sx={{
                  borderRadius: 3,
                  alignItems: "center",
                  "& .MuiAlert-message": {
                    fontWeight: 600,
                  },
                }}
              >
                {loginError || authError}
              </Alert>
            </Fade>
          )}

          <Box component="form" onSubmit={handleSubmit} noValidate>
            <Stack spacing={2.2}>
              <TextField
                fullWidth
                id="identifier"
                name="identifier"
                label="Email ou username"
                autoComplete="username"
                value={form.identifier}
                onChange={handleChange}
                error={Boolean(errors.identifier)}
                helperText={errors.identifier}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonOutlineRounded
                        sx={{ color: "#64748b", fontSize: 20 }}
                      />
                    </InputAdornment>
                  ),
                }}
                sx={fieldStyles}
              />

              <TextField
                fullWidth
                id="password"
                name="password"
                label="Mot de passe"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={form.password}
                onChange={handleChange}
                error={Boolean(errors.password)}
                helperText={errors.password}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlined sx={{ color: "#64748b", fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={
                          showPassword
                            ? "Masquer le mot de passe"
                            : "Afficher le mot de passe"
                        }
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        size="small"
                        sx={{
                          color: "#64748b",
                          "&:hover": {
                            color: "#1d4ed8",
                          },
                        }}
                      >
                        {showPassword ? (
                          <VisibilityOff fontSize="small" />
                        ) : (
                          <Visibility fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={fieldStyles}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                endIcon={!loading && <ArrowForwardRounded />}
                sx={{
                  mt: 0.5,
                  minHeight: 56,
                  borderRadius: 3.5,
                  textTransform: "none",
                  fontWeight: 800,
                  fontSize: "1rem",
                  letterSpacing: "-0.01em",
                  background: loading
                    ? "#93c5fd"
                    : "linear-gradient(135deg, #2563eb 0%, #1d4ed8 52%, #0f172a 100%)",
                  boxShadow: loading
                    ? "none"
                    : "0 18px 36px rgba(37, 99, 235, 0.24)",
                  "&:hover": {
                    background:
                      "linear-gradient(135deg, #1d4ed8 0%, #1e40af 52%, #0f172a 100%)",
                    boxShadow: "0 22px 42px rgba(29, 78, 216, 0.28)",
                  },
                  "&.Mui-disabled": {
                    color: "#fff",
                  },
                }}
              >
                {loading ? (
                  <CircularProgress size={24} sx={{ color: "#fff" }} />
                ) : (
                  "Se connecter"
                )}
              </Button>
            </Stack>
          </Box>
        </Stack>
      </Card>
    </Box>
  );
};

export default LoginPage;

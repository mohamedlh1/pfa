import React, {
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  AccountTreeOutlined,
  AddRounded,
  DeleteOutlineRounded,
  EditRounded,
  HubOutlined,
  LayersOutlined,
  RefreshRounded,
  SearchRounded,
  SouthEastRounded,
  TipsAndUpdatesOutlined,
} from "@mui/icons-material";
import { alpha, useTheme } from "@mui/material/styles";
import {
  Autocomplete,
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import {
  ConfirmModal,
  EmptyState,
  LoadingSpinner,
} from "../../components/shared";
import api, { endpoints } from "../../services/api";
import useAppStore from "../../hooks/useAppStore";
import {
  collectDescendantIds,
  filterCategoryTree,
  findCategoryNodeById,
  flattenCategoryTree,
} from "../../utils/categoryTree";

const EMPTY_FORM = {
  label: "",
  parentId: "",
};

const BRANCH_COLORS = ["#0f766e", "#0ea5e9", "#f97316", "#2563eb"];

const VIEW_MODE_OPTIONS = [
  { value: "all", label: "Toutes" },
  { value: "roots", label: "Racines" },
  { value: "leaves", label: "Feuilles" },
];

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const buildCountLabel = (count, label) =>
  `${count} ${label}${count > 1 ? "s" : ""}`;

const SummaryCard = ({ title, value, subtitle, accent, icon }) => (
  <Paper
    elevation={0}
    sx={{
      p: 2.25,
      borderRadius: "24px",
      border: "1px solid rgba(148,163,184,0.16)",
      background:
        "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(248,250,252,0.98) 100%)",
      boxShadow: "0 18px 46px rgba(15,23,42,0.08)",
    }}
  >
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

const CategoryBranch = ({ node, metaById, onAddChild, onEdit, onDelete }) => {
  const meta = metaById.get(node.id);

  if (!meta) {
    return null;
  }

  const accent = BRANCH_COLORS[meta.depth % BRANCH_COLORS.length];
  const branchIcon =
    meta.depth === 0 ? (
      <HubOutlined />
    ) : meta.isLeaf ? (
      <SouthEastRounded />
    ) : (
      <AccountTreeOutlined />
    );

  return (
    <Box
      sx={{
        position: "relative",
        pl: meta.depth === 0 ? 0 : { xs: 2.5, md: 3.25 },
      }}
    >
      {meta.depth > 0 && (
        <Box
          sx={{
            position: "absolute",
            left: { xs: 11, md: 15 },
            top: 0,
            bottom: 0,
            borderLeft: `1px solid ${alpha("#94a3b8", 0.28)}`,
          }}
        />
      )}

      <Paper
        elevation={0}
        sx={{
          position: "relative",
          overflow: "hidden",
          borderRadius: "22px",
          p: { xs: 2, md: 2.25 },
          border: "1px solid rgba(148, 163, 184, 0.16)",
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(248,250,252,0.98) 100%)",
          boxShadow: "0 12px 28px rgba(15, 23, 42, 0.06)",
          "&::before": {
            content: '""',
            position: "absolute",
            left: 0,
            top: 18,
            bottom: 18,
            width: 4,
            borderRadius: 999,
            backgroundColor: accent,
          },
        }}
      >
        <Stack spacing={1.75}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            alignItems={{ xs: "flex-start", md: "center" }}
            justifyContent="space-between"
          >
            <Stack
              direction="row"
              spacing={1.5}
              sx={{ width: "100%", minWidth: 0, alignItems: "flex-start" }}
            >
              <Avatar
                variant="rounded"
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: "16px",
                  background: `linear-gradient(135deg, ${alpha(
                    accent,
                    0.16,
                  )} 0%, ${alpha(accent, 0.08)} 100%)`,
                  color: accent,
                  border: `1px solid ${alpha(accent, 0.2)}`,
                  boxShadow: "0 14px 28px rgba(15, 23, 42, 0.08)",
                  flexShrink: 0,
                }}
              >
                {branchIcon}
              </Avatar>

              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Stack
                  direction="row"
                  spacing={1}
                  useFlexGap
                  flexWrap="wrap"
                  sx={{ mb: 1 }}
                >
                  <Chip
                    size="small"
                    label={`Niveau ${meta.depth + 1}`}
                    sx={{
                      bgcolor: alpha(accent, 0.14),
                      color: accent,
                      fontWeight: 700,
                    }}
                  />
                  <Chip
                    size="small"
                    label={
                      meta.isLeaf
                        ? "Feuille"
                        : buildCountLabel(meta.childrenCount, "sous-categorie")
                    }
                    variant="outlined"
                    sx={{
                      fontWeight: 700,
                      borderColor: alpha("#94a3b8", 0.3),
                      color: "#334155",
                    }}
                  />
                </Stack>

                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 800,
                    color: "#0f172a",
                    wordBreak: "break-word",
                  }}
                >
                  {node.label}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    mt: 0.6,
                    color: "#64748b",
                    wordBreak: "break-word",
                  }}
                >
                  {meta.path}
                </Typography>
              </Box>
            </Stack>

            <Stack
              direction="row"
              spacing={0.75}
              alignItems="center"
              sx={{ flexWrap: "wrap" }}
            >
              <Button
                size="small"
                variant="contained"
                startIcon={<AddRounded />}
                onClick={() => onAddChild(node.id)}
                sx={{
                  borderRadius: "14px",
                  textTransform: "none",
                  fontWeight: 700,
                  bgcolor: "#0f172a",
                  "&:hover": { bgcolor: "#1e293b" },
                }}
              >
                Sous-categorie
              </Button>

              <Tooltip title="Modifier">
                <IconButton
                  onClick={() => onEdit(node.id)}
                  sx={{
                    borderRadius: "14px",
                    border: `1px solid ${alpha("#94a3b8", 0.22)}`,
                    bgcolor: "#ffffff",
                  }}
                >
                  <EditRounded />
                </IconButton>
              </Tooltip>

              <Tooltip
                title={
                  meta.isLeaf
                    ? "Supprimer"
                    : "Supprime d'abord les sous-categories"
                }
              >
                <span>
                  <IconButton
                    color="error"
                    disabled={!meta.isLeaf}
                    onClick={() => onDelete(node.id)}
                    sx={{
                      borderRadius: "14px",
                      border: `1px solid ${alpha("#dc2626", 0.16)}`,
                      bgcolor: alpha("#dc2626", 0.04),
                    }}
                  >
                    <DeleteOutlineRounded />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </Stack>

          {node.children && node.children.length > 0 && (
            <Stack spacing={1.5}>
              {node.children.map((child) => (
                <CategoryBranch
                  key={child.id}
                  node={child}
                  metaById={metaById}
                  onAddChild={onAddChild}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </Stack>
          )}
        </Stack>
      </Paper>
    </Box>
  );
};

export default function CategoriesList() {
  const theme = useTheme();
  const fullScreenDialog = useMediaQuery(theme.breakpoints.down("sm"));
  const showSnackbar = useAppStore((state) => state.showSnackbar);

  const [categoryTree, setCategoryTree] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("all");

  const deferredSearch = useDeferredValue(search.trim().toLowerCase());

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await api.get(endpoints.categories.list);
      setCategoryTree(response.data || []);
    } catch (error) {
      showSnackbar(
        getErrorMessage(error, "Erreur lors du chargement des categories."),
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flatCategories = useMemo(
    () => flattenCategoryTree(categoryTree),
    [categoryTree],
  );
  const metaById = useMemo(
    () => new Map(flatCategories.map((item) => [item.id, item])),
    [flatCategories],
  );

  const filteredCategories = useMemo(
    () => filterCategoryTree(categoryTree, metaById, deferredSearch, viewMode),
    [categoryTree, deferredSearch, metaById, viewMode],
  );

  const filteredFlatCategories = useMemo(
    () => flattenCategoryTree(filteredCategories),
    [filteredCategories],
  );

  const editingNode = useMemo(
    () =>
      editingId === null ? null : findCategoryNodeById(categoryTree, editingId),
    [categoryTree, editingId],
  );

  const excludedParentIds = useMemo(() => {
    if (!editingNode) {
      return new Set();
    }

    const ids = new Set([editingNode.id]);
    collectDescendantIds(editingNode, ids);
    return ids;
  }, [editingNode]);

  const parentOptions = useMemo(
    () => flatCategories.filter((item) => !excludedParentIds.has(item.id)),
    [excludedParentIds, flatCategories],
  );

  const selectedParentMeta = useMemo(() => {
    if (!formData.parentId) {
      return null;
    }
    return metaById.get(Number(formData.parentId)) ?? null;
  }, [formData.parentId, metaById]);

  const deleteMeta = useMemo(() => {
    if (deletingId === null) {
      return null;
    }
    return metaById.get(deletingId) ?? null;
  }, [deletingId, metaById]);

  const totalCategories = flatCategories.length;
  const rootCategories = flatCategories.filter(
    (item) => item.depth === 0,
  ).length;
  const leafCategories = flatCategories.filter((item) => item.isLeaf).length;
  const maxDepth = flatCategories.reduce(
    (depth, item) => Math.max(depth, item.depth),
    0,
  );

  const summaryCards = [
    {
      label: "Total categories",
      value: totalCategories,
      helper: `${filteredFlatCategories.length} visibles`,
      icon: <LayersOutlined />,
      accent: "#14b8a6",
    },
    {
      label: "Categories racines",
      value: rootCategories,
      helper: "Structure principale",
      icon: <HubOutlined />,
      accent: "#38bdf8",
    },
    {
      label: "Categories feuilles",
      value: leafCategories,
      helper: "Pretes a recevoir des articles",
      icon: <SouthEastRounded />,
      accent: "#f59e0b",
    },
    {
      label: "Niveaux detectes",
      value: totalCategories === 0 ? 0 : maxDepth + 1,
      helper: "Profondeur maximale",
      icon: <AccountTreeOutlined />,
      accent: "#2563eb",
    },
  ];

  const activeViewLabel =
    VIEW_MODE_OPTIONS.find((option) => option.value === viewMode)?.label ||
    "Toutes";

  const resetDialog = () => {
    setDialogOpen(false);
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setSubmitting(false);
  };

  const resetFilters = () => {
    setSearch("");
    setViewMode("all");
  };

  const openCreateDialog = (parentId) => {
    setEditingId(null);
    setFormData({
      ...EMPTY_FORM,
      parentId: parentId ? String(parentId) : "",
    });
    setDialogOpen(true);
  };

  const openEditDialog = (id) => {
    const meta = metaById.get(id);
    if (!meta) {
      return;
    }

    setEditingId(id);
    setFormData({
      label: meta.label || "",
      parentId: meta.parentId ? String(meta.parentId) : "",
    });
    setDialogOpen(true);
  };

  const openDeleteDialog = (id) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const handleSubmit = async () => {
    const label = formData.label.trim();
    if (!label) {
      showSnackbar("Le libelle de la categorie est obligatoire.", "error");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        label,
        parent: formData.parentId ? { id: Number(formData.parentId) } : null,
      };

      if (editingId === null) {
        await api.post(endpoints.categories.create, payload);
        showSnackbar("Categorie creee avec succes.", "success");
      } else {
        await api.put(endpoints.categories.update(editingId), payload);
        showSnackbar("Categorie modifiee avec succes.", "success");
      }

      resetDialog();
      await fetchCategories();
    } catch (error) {
      showSnackbar(
        getErrorMessage(
          error,
          "Erreur lors de l'enregistrement de la categorie.",
        ),
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (deletingId === null) {
      return;
    }

    try {
      setSubmitting(true);
      await api.delete(endpoints.categories.delete(deletingId));
      showSnackbar("Categorie supprimee avec succes.", "success");
      setDeleteDialogOpen(false);
      setDeletingId(null);
      await fetchCategories();
    } catch (error) {
      showSnackbar(
        getErrorMessage(
          error,
          "Erreur lors de la suppression de la categorie.",
        ),
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: "60vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <LoadingSpinner />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: "100%",
        background:
          "radial-gradient(circle at top left, rgba(15,23,42,0.08) 0%, rgba(255,255,255,1) 38%, rgba(241,245,249,1) 100%)",
        borderRadius: "28px",
      }}
    >
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2.5, md: 3.5 },
          mb: 3,
          borderRadius: "30px",
          overflow: "hidden",
          color: "#e2e8f0",
          border: "1px solid rgba(15,23,42,0.08)",
          background:
            "linear-gradient(135deg, rgba(15,23,42,0.96) 0%, rgba(30,41,59,0.94) 48%, rgba(100,116,139,0.92) 100%)",
          boxShadow: "0 22px 60px rgba(15,23,42,0.16)",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 2,
            flexWrap: "wrap",
          }}
        >
          <Box sx={{ maxWidth: 760 }}>
            <Chip
              icon={<LayersOutlined />}
              label="Gestion du categories"
              sx={{
                mb: 1.6,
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
              Categories
            </Typography>
          </Box>

          <Box textAlign={{ xs: "left", md: "right" }}>
            <Button
              type="button"
              variant="contained"
              startIcon={<AddRounded />}
              onClick={() => openCreateDialog()}
              sx={{
                borderRadius: "14px",
                fontWeight: 800,
                background: "linear-gradient(90deg, #0f172a 0%, #334155 100%)",
              }}
            >
              Nouvelle categorie
            </Button>
          </Box>
        </Box>
      </Paper>

      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 2.5 },
          mt: 3,
          mb: 3,
          borderRadius: "26px",
          border: "1px solid rgba(148,163,184,0.16)",
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(248,250,252,0.98) 100%)",
          boxShadow: "0 18px 46px rgba(15,23,42,0.08)",
        }}
      >
        <Stack spacing={2}>
          <Stack
            direction={{ xs: "column", xl: "row" }}
            spacing={2}
            justifyContent="space-between"
          >
            <TextField
              value={search}
              onChange={(event) =>
                startTransition(() => setSearch(event.target.value))
              }
              placeholder="Rechercher par libelle ou chemin"
              fullWidth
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

            <Stack
              direction="row"
              spacing={1}
              useFlexGap
              flexWrap="wrap"
            ></Stack>
          </Stack>
        </Stack>
      </Paper>

      <Grid container spacing={3}>
        <Paper
          elevation={0}
          sx={{
            borderRadius: "24px",
            border: "1px solid rgba(148,163,184,0.16)",
            p: { xs: 2, md: 3 },
            boxShadow: "0 18px 42px rgba(15, 23, 42, 0.06)",
            background:
              "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(248,250,252,0.98) 100%)",
          }}
        >
          <Stack spacing={2.5}>
            <Stack
              direction={{ xs: "column", lg: "row" }}
              spacing={2}
              justifyContent="space-between"
            >
              <Box>
                <Typography
                  variant="h5"
                  sx={{ fontWeight: 900, color: "#0f172a" }}
                >
                  Arborescence des categories
                </Typography>
                <Typography variant="body2" sx={{ color: "#64748b", mt: 0.75 }}>
                  {filteredFlatCategories.length} categorie
                  {filteredFlatCategories.length > 1 ? "s" : ""} affichee
                  {filteredFlatCategories.length > 1 ? "s" : ""} dans la vue
                  courante.
                </Typography>
              </Box>

              <Chip
                label={`Mode : ${activeViewLabel}`}
                sx={{
                  alignSelf: { xs: "flex-start", lg: "center" },
                  fontWeight: 700,
                  color: "#0f172a",
                  backgroundColor: alpha("#0f172a", 0.04),
                  border: `1px solid ${alpha("#0f172a", 0.08)}`,
                }}
              />
            </Stack>

            <Divider />

            {filteredCategories.length === 0 ? (
              <EmptyState
                icon={SearchRounded}
                title="Aucun resultat"
                description="Ajuste la recherche ou le mode d'affichage pour retrouver une categorie."
                actionLabel="Ajouter une categorie"
                onAction={() => openCreateDialog()}
              />
            ) : (
              <Stack spacing={1.5}>
                {filteredCategories.map((category) => (
                  <CategoryBranch
                    key={category.id}
                    node={category}
                    metaById={metaById}
                    onAddChild={openCreateDialog}
                    onEdit={openEditDialog}
                    onDelete={openDeleteDialog}
                  />
                ))}
              </Stack>
            )}
          </Stack>
        </Paper>
      </Grid>

      <Dialog
        open={dialogOpen}
        onClose={resetDialog}
        fullWidth
        maxWidth="sm"
        fullScreen={fullScreenDialog}
        PaperProps={{
          sx: {
            borderRadius: "24px",
            border: "1px solid rgba(148,163,184,0.16)",
            boxShadow: "0 20px 44px rgba(15,23,42,0.12)",
          },
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Typography variant="h5" sx={{ fontWeight: 900 }}>
            {editingId === null
              ? "Nouvelle categorie"
              : "Modifier la categorie"}
          </Typography>

          <br />
        </DialogTitle>
        <DialogContent sx={{ pt: 1 }}>
          <Stack spacing={2.25}>
            <TextField
              label="Libelle"
              value={formData.label}
              onChange={(event) =>
                setFormData((previous) => ({
                  ...previous,
                  label: event.target.value,
                }))
              }
              fullWidth
              autoFocus
            />

            <Autocomplete
              options={parentOptions}
              value={selectedParentMeta}
              onChange={(_event, value) =>
                setFormData((previous) => ({
                  ...previous,
                  parentId: value ? String(value.id) : "",
                }))
              }
              getOptionLabel={(option) => option.path}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              noOptionsText="Aucune categorie disponible"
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
                  label="Categorie parent"
                  placeholder="Choisir une categorie parent"
                  fullWidth
                />
              )}
            />

            <Paper
              elevation={0}
              sx={{
                p: 2,
                borderRadius: "18px",
                border: "1px solid rgba(148,163,184,0.16)",
                background:
                  "linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(248,250,252,0.98) 100%)",
              }}
            >
              <Typography variant="body2" sx={{ mt: 1, color: "#64748b" }}>
                {selectedParentMeta
                  ? `${selectedParentMeta.path} -> ${formData.label.trim() || "Nouvelle categorie"}`
                  : formData.label.trim() || "Categorie racine"}
              </Typography>
            </Paper>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={resetDialog} color="inherit">
            Annuler
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit}
            disabled={submitting}
            startIcon={editingId === null ? <AddRounded /> : <EditRounded />}
            sx={{ borderRadius: "12px" }}
          >
            {editingId === null ? "Creer" : "Enregistrer"}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmModal
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false);
          setDeletingId(null);
        }}
        onConfirm={handleDelete}
        title="Supprimer la categorie"
        message={
          deleteMeta
            ? `Confirme la suppression de "${deleteMeta.path}". La suppression sera refusee si la categorie contient des sous-categories ou des produits rattaches.`
            : "Confirme la suppression de cette categorie."
        }
        confirmLabel="Supprimer"
      />
    </Box>
  );
}

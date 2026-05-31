export const formatCurrency = (amount) => {
  const safeAmount = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "TND",
  }).format(safeAmount);
};

export const formatDate = (dateString) => {
  if (!dateString) return "-";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(dateString));
};

export const formatDateTime = (dateString) => {
  if (!dateString) return "-";
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
};

export const getStatusColor = (statut) => {
  const normalizedStatus = String(statut || "").toLowerCase();
  const colors = {
    actif: "success",
    inactif: "default",
    nouveau: "info",
    en_cours: "warning",
    traite: "success",
    refuse: "error",
    invite: "default",
    connecte: "primary",
    inscrit: "primary",
  };
  return colors[normalizedStatus] || "default";
};

export const getStatusLabel = (statut) => {
  const normalizedStatus = String(statut || "").toLowerCase();
  const labels = {
    actif: "Actif",
    inactif: "Inactif",
    nouveau: "Nouveau",
    en_cours: "En cours",
    traite: "Traite",
    refuse: "Refuse",
    invite: "Invite",
    connecte: "Connecte",
    inscrit: "Inscrit",
    site_web: "Site web",
    email: "Email",
    telephone: "Telephone",
  };
  return labels[normalizedStatus] || statut || "-";
};

export const generateReference = (prefix = "REF") => {
  const num = Math.floor(Math.random() * 9000) + 1000;
  return `${prefix}-${new Date().getFullYear()}-${num}`;
};

export const truncateText = (text, maxLength = 80) => {
  if (!text) return "";
  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
};

export const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
};

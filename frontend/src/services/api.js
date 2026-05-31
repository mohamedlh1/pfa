import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080/api";
const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    const isAuthCheck =
      requestUrl.includes("/auth/is-auth") || requestUrl.includes("/auth/me");
    const isLoginRequest = requestUrl.includes("/auth/login");

    if (
      error.response?.status === 401 &&
      !isAuthCheck &&
      !isLoginRequest &&
      window.location.pathname !== "/login"
    ) {
      window.location.href = "/login";
    }

    return Promise.reject(error);
  },
);

export default api;

export const buildAssetUrl = (value) => {
  if (!value) return "";
  if (
    /^https?:\/\//i.test(value) ||
    value.startsWith("blob:") ||
    value.startsWith("data:")
  ) {
    return value;
  }
  return `${API_ORIGIN}${value.startsWith("/") ? value : `/${value}`}`;
};

export const endpoints = {
  auth: {
    login: "/auth/login",
    logout: "/auth/logout",
    me: "/auth/me",
  },
  users: {
    list: "/user",
    me: "/auth/me",
    detail: (id) => `/user/${id}`,
    create: "/user",
    update: (id) => `/user/${id}`,
    activate: (id) => `/user/activate/${id}`,
    desactivate: (id) => `/user/desactivate/${id}`,
  },
  uploads: {
    images: "/uploads/images",
  },
  produits: {
    list: "/article",
    detail: (id) => `/article/${id}`,
    create: "/article",
    update: (id) => `/article/${id}`,
    delete: (id) => `/article/${id}`,
    activate: (id) => `/article/activate/${id}`,
    desactivate: (id) => `/article/desactivate/${id}`,
  },
  categories: {
    list: "/categorie",
    detail: (id) => `/categorie/${id}`,
    create: "/categorie",
    update: (id) => `/categorie/${id}`,
    delete: (id) => `/categorie/${id}`,
  },
  bannieres: {
    list: "/bannieres",
    detail: (id) => `/bannieres/${id}`,
    create: "/bannieres",
    update: (id) => `/bannieres/${id}`,
    delete: (id) => `/bannieres/${id}`,
  },
  partenaires: {
    list: "/partenaires",
    detail: (id) => `/partenaires/${id}`,
    create: "/partenaires",
    update: (id) => `/partenaires/${id}`,
    delete: (id) => `/partenaires/${id}`,
  },
  fournisseurs: {
    list: "/fournisseur",
    detail: (id) => `/fournisseur/${id}`,
    create: "/fournisseur",
    update: (id) => `/fournisseur/${id}`,
    delete: (id) => `/fournisseur/${id}`,
  },
  receptions: {
    list: "/reception",
    detail: (id) => `/reception/${id}`,
    edit: (id) => `/reception/${id}/edit`,
    create: "/reception",
    update: (id) => `/reception/${id}`,
    delete: (id) => `/reception/${id}`,
  },
  ventes: {
    list: "/vente",
    detail: (id) => `/vente/${id}`,
    edit: (id) => `/vente/${id}/edit`,
    create: "/vente",
    update: (id) => `/vente/${id}`,
    delete: (id) => `/vente/${id}`,
  },
  devis: {
    list: "/devis",
    detail: (id) => `/devis/${id}`,
    updateStatut: (id) => `/devis/${id}/statut`,
    updateNote: (id) => `/devis/${id}/note`,
  },
  clients: {
    list: "/client",
    detail: (id) => `/client/${id}`,
    create: "/client",
    update: (id) => `/client/${id}`,
    delete: (id) => `/client/${id}`,
  },
  pages: {
    list: "/pages",
    detail: (id) => `/pages/${id}`,
    update: (id) => `/pages/${id}`,
  },
  emplacements: {
    list: "/emplacements",
    detail: (id) => `/emplacements/${id}`,
    create: "/emplacements",
    update: (id) => `/emplacements/${id}`,
    delete: (id) => `/emplacements/${id}`,
  },
  parametres: {
    get: "/parametres",
    update: "/parametres",
  },
  dashboard: {
    stats: "/dashboard/stats",
  },
};

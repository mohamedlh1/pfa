import { create } from "zustand";
import api, { endpoints } from "../services/api";

const extractUser = (payload) => {
  if (!payload) {
    return null;
  }

  if (payload.user) {
    return payload.user;
  }

  if (Object.prototype.hasOwnProperty.call(payload, "token")) {
    return null;
  }

  return payload;
};

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  loading: true,
  initialized: false,
  error: null,

  login: async (identifier, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post(endpoints.auth.login, {
        username: identifier,
        password: password,
      });
      let user = extractUser(data);

      if (!user) {
        const profile = await api.get(endpoints.auth.me);
        user = extractUser(profile.data);
      }

      set({
        user,
        isAuthenticated: true,
        loading: false,
        initialized: true,
        error: null,
      });
      return user;
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        "Email, username ou mot de passe incorrect";
      set({
        user: null,
        isAuthenticated: false,
        loading: false,
        initialized: true,
        error: message,
      });
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.post(endpoints.auth.logout);
    } finally {
      set({
        user: null,
        isAuthenticated: false,
        loading: false,
        initialized: true,
        error: null,
      });
    }
  },

  checkAuth: async () => {
    set((state) => ({ ...state, loading: true }));
    try {
      const { data } = await api.get(endpoints.auth.me);
      const user = extractUser(data);
      set({
        user,
        isAuthenticated: true,
        loading: false,
        initialized: true,
        error: null,
      });
    } catch {
      set({
        user: null,
        isAuthenticated: false,
        loading: false,
        initialized: true,
        error: null,
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

export default useAuthStore;

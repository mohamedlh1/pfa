import { create } from 'zustand';

const useAppStore = create((set) => ({
  sidebarOpen: true,
  sidebarMobileOpen: false,
  snackbar: { open: false, message: '', severity: 'success' },

  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  closeSidebar: () => set({ sidebarOpen: false }),
  toggleSidebarMobile: () => set((state) => ({ sidebarMobileOpen: !state.sidebarMobileOpen })),
  closeSidebarMobile: () => set({ sidebarMobileOpen: false }),

  showSnackbar: (message, severity = 'success') => set({ snackbar: { open: true, message, severity } }),
  hideSnackbar: () => set((state) => ({ snackbar: { ...state.snackbar, open: false } })),
}));

export default useAppStore;

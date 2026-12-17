"use client";

import { create } from "zustand";

export type EnquiryContext = {
  interestedIn?: "trip" | "stay" | "rental" | "custom";
  interestedId?: string;
  name?: string;
};

export type UiState = {
  mobileMenuOpen: boolean;
  searchOpen: boolean;
  enquiryOpen: boolean;
  enquiryContext: EnquiryContext;
  sidebarCollapsed: boolean;
  setMobileMenuOpen: (value: boolean) => void;
  setSearchOpen: (value: boolean) => void;
  openEnquiry: (context?: EnquiryContext) => void;
  closeEnquiry: () => void;
  toggleSidebar: () => void;
};

export const useUiStore = create<UiState>((set) => ({
  mobileMenuOpen: false,
  searchOpen: false,
  enquiryOpen: false,
  enquiryContext: {},
  sidebarCollapsed: false,
  setMobileMenuOpen: (mobileMenuOpen) => set({ mobileMenuOpen }),
  setSearchOpen: (searchOpen) => set({ searchOpen }),
  openEnquiry: (enquiryContext = {}) => set({ enquiryOpen: true, enquiryContext }),
  closeEnquiry: () => set({ enquiryOpen: false }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
}));

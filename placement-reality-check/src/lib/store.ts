import { create } from 'zustand';
import { Student, ChatMessage, ChatMode, RealityScore } from '@/types';

interface AppState {
  // Student
  studentId: string | null;
  student: Student | null;
  setStudentId: (id: string) => void;
  setStudent: (student: Student | null) => void;

  // Theme
  theme: 'dark' | 'light';
  toggleTheme: () => void;

  // Chat
  chatMessages: ChatMessage[];
  chatMode: ChatMode;
  setChatMode: (mode: ChatMode) => void;
  addChatMessage: (message: ChatMessage) => void;
  clearChat: () => void;

  // Reality Score
  realityScore: RealityScore | null;
  setRealityScore: (score: RealityScore) => void;

  // Sidebar
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;

  // Loading states
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Student
  studentId: null,
  student: null,
  setStudentId: (id) => set({ studentId: id }),
  setStudent: (student) => set({ student }),

  // Theme
  theme: 'dark',
  toggleTheme: () =>
    set((state) => {
      const newTheme = state.theme === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        localStorage.setItem('theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
      }
      return { theme: newTheme };
    }),

  // Chat
  chatMessages: [],
  chatMode: 'career_mentor',
  setChatMode: (mode) => set({ chatMode: mode, chatMessages: [] }),
  addChatMessage: (message) =>
    set((state) => ({ chatMessages: [...state.chatMessages, message] })),
  clearChat: () => set({ chatMessages: [] }),

  // Reality Score
  realityScore: null,
  setRealityScore: (score) => set({ realityScore: score }),

  // Sidebar
  sidebarOpen: true,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  // Loading
  isLoading: false,
  setLoading: (loading) => set({ isLoading: loading }),
}));

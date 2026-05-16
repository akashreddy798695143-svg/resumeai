import { create } from "zustand";

interface ResumeState {
  resumeText: string;
  analysis: any;
  matchAnalysis: any;
  loading: boolean;
  mode: 'professional' | 'roast';
  setResumeText: (text: string) => void;
  setLoading: (loading: boolean) => void;
  setAnalysis: (analysis: any) => void;
  setMatchAnalysis: (matchAnalysis: any) => void;
  setMode: (mode: 'professional' | 'roast') => void;
}

export const useResumeStore = create<ResumeState>((set) => ({
  resumeText: "",
  analysis: null,
  matchAnalysis: null,
  loading: false,
  mode: 'professional',
  setResumeText: (text) => set({ resumeText: text }),
  setLoading: (loading) => set({ loading }),
  setAnalysis: (analysis) => set({ analysis }),
  setMatchAnalysis: (matchAnalysis) => set({ matchAnalysis }),
  setMode: (mode) => set({ mode }),
}));

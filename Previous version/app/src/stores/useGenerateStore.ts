import { create } from 'zustand';
import type { Asset, AISynthesis, Shot, Script } from '@/types';

interface GenerateState {
  currentStep: 'input' | 'synthesis' | 'questions' | 'review';
  userInput: string;
  attachedAssets: Asset[];
  aiSynthesis: AISynthesis | null;
  currentQuestionIndex: number;
  answers: Record<string, string>;
  generatedScript: Script | null;
  viewMode: 'table' | 'storyboard';
  activeTab: 'description' | 'video';
  selectedShot: Shot | null;
  isLoading: boolean;

  setStep: (step: 'input' | 'synthesis' | 'questions' | 'review') => void;
  setUserInput: (input: string) => void;
  addAsset: (asset: Asset) => void;
  removeAsset: (id: string) => void;
  setSynthesis: (synthesis: AISynthesis) => void;
  answerQuestion: (questionId: string, answer: string) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  setScript: (script: Script) => void;
  setViewMode: (mode: 'table' | 'storyboard') => void;
  setActiveTab: (tab: 'description' | 'video') => void;
  setSelectedShot: (shot: Shot | null) => void;
  setIsLoading: (loading: boolean) => void;
  reset: () => void;
}

const initialState = {
  currentStep: 'input' as const,
  userInput: '',
  attachedAssets: [],
  aiSynthesis: null,
  currentQuestionIndex: 0,
  answers: {},
  generatedScript: null,
  viewMode: 'table' as const,
  activeTab: 'description' as const,
  selectedShot: null,
  isLoading: false,
};

export const useGenerateStore = create<GenerateState>((set) => ({
  ...initialState,

  setStep: (step) => set({ currentStep: step }),
  setUserInput: (input) => set({ userInput: input }),
  addAsset: (asset) => set((s) => ({ attachedAssets: [...s.attachedAssets, asset] })),
  removeAsset: (id) => set((s) => ({ attachedAssets: s.attachedAssets.filter((a) => a.id !== id) })),
  setSynthesis: (synthesis) => set({ aiSynthesis: synthesis, currentStep: 'questions' }),
  answerQuestion: (questionId, answer) =>
    set((s) => ({ answers: { ...s.answers, [questionId]: answer } })),
  nextQuestion: () =>
    set((s) => ({
      currentQuestionIndex: Math.min(s.currentQuestionIndex + 1, 4),
    })),
  prevQuestion: () =>
    set((s) => ({
      currentQuestionIndex: Math.max(s.currentQuestionIndex - 1, 0),
    })),
  setScript: (script) => set({ generatedScript: script, currentStep: 'review' }),
  setViewMode: (mode) => set({ viewMode: mode }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setSelectedShot: (shot) => set({ selectedShot: shot }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  reset: () => set(initialState),
}));

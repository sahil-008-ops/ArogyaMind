import { create } from "zustand";
import { persist } from "zustand/middleware";
import { v4 as uuidv4 } from "uuid";
import type { ChatMessage } from "./counsellor";

interface WearableData {
  hrv: number;
  heartRate: number;
  sleepHours: number;
  sleepQuality: "poor" | "fair" | "good";
  stressScore: number; // 0-100
}

interface HabitStar {
  id: string;
  habit: string;
  earnedAt: string;
  constellation: string;
}

interface Session {
  id: string;
  startedAt: string;
  messages: ChatMessage[];
  reportGenerated: boolean;
  moodScore?: number;
}

export interface AppState {
  // Onboarding
  hasCompletedOnboarding: boolean;
  setHasCompletedOnboarding: (val: boolean) => void;
  reasonsForVisit: string[];
  setReasonsForVisit: (reasons: string[]) => void;
  languagePreference: string;
  setLanguagePreference: (lang: string) => void;

  // Next Session Intention
  intentionForNextSession: string;
  setIntentionForNextSession: (intent: string) => void;

  // User
  userId: string;
  userName: string;
  setUserName: (name: string) => void;

  // Sessions
  sessions: Session[];
  currentSessionId: string | null;
  startNewSession: () => string;
  addMessage: (sessionId: string, message: ChatMessage) => void;
  getCurrentMessages: () => ChatMessage[];
  markReportGenerated: (sessionId: string) => void;
  setSessionMood: (sessionId: string, moodScore: number) => void;

  // Wellness
  wearableData: WearableData;
  refreshWearableData: () => void;

  // Habits
  habitStars: HabitStar[];
  addHabitStar: (habit: string) => void;

  // Settings
  privacyMode: boolean;
  togglePrivacyMode: () => void;
  reducedMotion: boolean;
  setReducedMotion: (val: boolean) => void;
  textSize: "normal" | "large" | "xlarge";
  setTextSize: (size: "normal" | "large" | "xlarge") => void;
  lowEyeStrain: boolean;
  setLowEyeStrain: (val: boolean) => void;

  enterpriseMode: boolean;
  setEnterpriseMode: (val: boolean) => void;
  enterpriseBrand: string;
  setEnterpriseBrand: (brand: string) => void;

  // Crisis
  showCrisisWidget: boolean;
  setCrisisWidget: (show: boolean) => void;

  // Global Reset
  clearAllData: () => void;
}

const generateWearable = (): WearableData => ({
  hrv: Math.floor(45 + Math.random() * 40),
  heartRate: Math.floor(62 + Math.random() * 25),
  sleepHours: parseFloat((5 + Math.random() * 3).toFixed(1)),
  sleepQuality: (["poor", "fair", "good"] as const)[Math.floor(Math.random() * 3)],
  stressScore: Math.floor(20 + Math.random() * 60),
});

const CONSTELLATION_NAMES = [
  "Shanti Nebula", "Moksha Cluster", "Dharma Ring", "Ananda Galaxy", "Sukha Orbit",
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Onboarding
      hasCompletedOnboarding: false,
      setHasCompletedOnboarding: (val) => set({ hasCompletedOnboarding: val }),
      reasonsForVisit: [],
      setReasonsForVisit: (reasons) => set({ reasonsForVisit: reasons }),
      languagePreference: "English",
      setLanguagePreference: (lang) => set({ languagePreference: lang }),

      // Next Session Intention
      intentionForNextSession: "",
      setIntentionForNextSession: (intent) => set({ intentionForNextSession: intent }),

      userId: `user_${uuidv4().slice(0, 8)}`,
      userName: "",
      setUserName: (name) => set({ userName: name }),

      sessions: [],
      currentSessionId: null,

      startNewSession: () => {
        const id = uuidv4();
        const session: Session = {
          id,
          startedAt: new Date().toISOString(),
          messages: [],
          reportGenerated: false,
        };
        set(s => ({ sessions: [...s.sessions, session], currentSessionId: id }));
        return id;
      },

      addMessage: (sessionId, message) =>
        set(s => ({
          sessions: s.sessions.map(sess =>
            sess.id === sessionId
              ? { ...sess, messages: [...sess.messages, message] }
              : sess
          ),
        })),

      getCurrentMessages: () => {
        const { sessions, currentSessionId } = get();
        const session = sessions.find(s => s.id === currentSessionId);
        return session?.messages ?? [];
      },

      markReportGenerated: (sessionId) =>
        set(s => ({
          sessions: s.sessions.map(sess =>
            sess.id === sessionId ? { ...sess, reportGenerated: true } : sess
          ),
        })),

      setSessionMood: (sessionId, moodScore) =>
        set(s => ({
          sessions: s.sessions.map(sess =>
            sess.id === sessionId ? { ...sess, moodScore } : sess
          ),
        })),

      wearableData: generateWearable(),
      refreshWearableData: () => set({ wearableData: generateWearable() }),

      habitStars: [],
      addHabitStar: (habit) =>
        set(s => ({
          habitStars: [
            ...s.habitStars,
            {
              id: uuidv4(),
              habit,
              earnedAt: new Date().toISOString(),
              constellation: CONSTELLATION_NAMES[s.habitStars.length % CONSTELLATION_NAMES.length],
            },
          ],
        })),

      privacyMode: false,
      togglePrivacyMode: () => set(s => ({ privacyMode: !s.privacyMode })),
      reducedMotion: false,
      setReducedMotion: (val) => set({ reducedMotion: val }),
      textSize: "normal",
      setTextSize: (size) => set({ textSize: size }),
      lowEyeStrain: false,
      setLowEyeStrain: (val) => set({ lowEyeStrain: val }),

      enterpriseMode: false,
      setEnterpriseMode: (val) => set({ enterpriseMode: val }),
      enterpriseBrand: "Paranoid Home",
      setEnterpriseBrand: (brand) => set({ enterpriseBrand: brand }),

      showCrisisWidget: false,
      setCrisisWidget: (show) => set({ showCrisisWidget: show }),
      
      clearAllData: () => set({
        hasCompletedOnboarding: false,
        reasonsForVisit: [],
        languagePreference: "English",
        intentionForNextSession: "",
        userName: "",
        sessions: [],
        currentSessionId: null,
        wearableData: generateWearable(),
        habitStars: [],
        privacyMode: false,
        reducedMotion: false,
        textSize: "normal",
        lowEyeStrain: false,
        enterpriseMode: false,
        enterpriseBrand: "Paranoid Home",
        showCrisisWidget: false,
      }),
    }),
    {
      name: "paranoid-home-store",
      partialize: (s) => ({
        hasCompletedOnboarding: s.hasCompletedOnboarding,
        reasonsForVisit: s.reasonsForVisit,
        languagePreference: s.languagePreference,
        intentionForNextSession: s.intentionForNextSession,
        userId: s.userId,
        userName: s.userName,
        sessions: s.sessions,
        habitStars: s.habitStars,
        privacyMode: s.privacyMode,
        reducedMotion: s.reducedMotion,
        textSize: s.textSize,
        lowEyeStrain: s.lowEyeStrain,
        enterpriseMode: s.enterpriseMode,
        enterpriseBrand: s.enterpriseBrand,
      }),
    }
  )
);

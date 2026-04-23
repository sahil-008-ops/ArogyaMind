import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ChatMessage } from "./counsellor";

// SECURITY FIX #16: Use crypto.randomUUID() for all generated identifiers.
// Math.random() is predictable and must not be used for security-sensitive IDs.
function secureId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Fallback for older Node.js runtimes
  return Array.from({ length: 16 }, () =>
    Math.floor(Math.random() * 16).toString(16)
  ).join("");
}

interface WearableData {
  hrv: number;
  heartRate: number;
  sleepHours: number;
  sleepQuality: "poor" | "fair" | "good";
  stressScore: number; // 0-100
}

export interface HabitStar {
  id: string;
  habit: string;
  earnedAt: string;
  constellation: string;
}

export interface Session {
  id: string;
  startedAt: string;
  messages: ChatMessage[];
  reportGenerated: boolean;
  moodScore?: number;
}

interface AppState {
  // User
  userId: string;
  userName: string;
  setUserName: (name: string) => void;

  // Onboarding
  hasCompletedOnboarding: boolean;
  setHasCompletedOnboarding: (v: boolean) => void;
  reasonsForVisit: string[];
  setReasonsForVisit: (reasons: string[]) => void;
  languagePreference: string;
  setLanguagePreference: (lang: string) => void;

  // Sessions
  sessions: Session[];
  currentSessionId: string | null;
  startNewSession: () => string;
  addMessage: (sessionId: string, message: ChatMessage) => void;
  getCurrentMessages: () => ChatMessage[];
  markReportGenerated: (sessionId: string) => void;

  // Wellness
  wearableData: WearableData;
  refreshWearableData: () => void;

  // Habits
  habitStars: HabitStar[];
  addHabitStar: (habit: string) => void;

  // Settings
  privacyMode: boolean;
  togglePrivacyMode: () => void;
  enterpriseMode: boolean;
  setEnterpriseMode: (v: boolean) => void;
  enterpriseBrand: string;
  setEnterpriseBrand: (brand: string) => void;

  // Accessibility
  reducedMotion: boolean;
  setReducedMotion: (v: boolean) => void;
  lowEyeStrain: boolean;
  setLowEyeStrain: (v: boolean) => void;
  textSize: "normal" | "large" | "xlarge";
  setTextSize: (size: "normal" | "large" | "xlarge") => void;

  // Crisis
  showCrisisWidget: boolean;
  setCrisisWidget: (show: boolean) => void;

  // Data Management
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
      // SECURITY FIX #3, #16: userId is a local client-side identifier only.
      // Real user isolation is enforced server-side via JWT (see lib/auth.ts).
      // We use crypto.randomUUID() here instead of Math.random() for better entropy.
      userId: `user_${secureId().slice(0, 8)}`,
      userName: "",
      setUserName: (name) => set({ userName: name }),

      // Onboarding
      hasCompletedOnboarding: false,
      setHasCompletedOnboarding: (v) => set({ hasCompletedOnboarding: v }),
      reasonsForVisit: [],
      setReasonsForVisit: (reasons) => set({ reasonsForVisit: reasons }),
      languagePreference: "English",
      setLanguagePreference: (lang) => set({ languagePreference: lang }),

      sessions: [],
      currentSessionId: null,

      startNewSession: () => {
        const id = secureId();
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

      wearableData: generateWearable(),
      refreshWearableData: () => set({ wearableData: generateWearable() }),

      habitStars: [],
      addHabitStar: (habit) =>
        set(s => ({
          habitStars: [
            ...s.habitStars,
            {
              id: secureId(),
              habit,
              earnedAt: new Date().toISOString(),
              constellation: CONSTELLATION_NAMES[s.habitStars.length % CONSTELLATION_NAMES.length],
            },
          ],
        })),

      privacyMode: false,
      togglePrivacyMode: () => set(s => ({ privacyMode: !s.privacyMode })),
      enterpriseMode: false,
      setEnterpriseMode: (v) => set({ enterpriseMode: v }),
      enterpriseBrand: "Paranoid Home",
      setEnterpriseBrand: (brand) => set({ enterpriseBrand: brand }),

      // Accessibility
      reducedMotion: false,
      setReducedMotion: (v) => set({ reducedMotion: v }),
      lowEyeStrain: false,
      setLowEyeStrain: (v) => set({ lowEyeStrain: v }),
      textSize: "normal" as const,
      setTextSize: (size) => set({ textSize: size }),

      showCrisisWidget: false,
      setCrisisWidget: (show) => set({ showCrisisWidget: show }),

      // Data Management
      clearAllData: () => {
        set({
          userName: "",
          hasCompletedOnboarding: false,
          reasonsForVisit: [],
          languagePreference: "English",
          sessions: [],
          currentSessionId: null,
          habitStars: [],
          privacyMode: false,
          enterpriseMode: false,
          enterpriseBrand: "Paranoid Home",
          reducedMotion: false,
          lowEyeStrain: false,
          textSize: "normal",
          showCrisisWidget: false,
        });
      },
    }),
    {
      name: "paranoid-home-store",
      partialize: (s) => ({
        userId: s.userId,
        userName: s.userName,
        hasCompletedOnboarding: s.hasCompletedOnboarding,
        reasonsForVisit: s.reasonsForVisit,
        languagePreference: s.languagePreference,
        sessions: s.sessions,
        habitStars: s.habitStars,
        privacyMode: s.privacyMode,
        enterpriseMode: s.enterpriseMode,
        enterpriseBrand: s.enterpriseBrand,
        reducedMotion: s.reducedMotion,
        lowEyeStrain: s.lowEyeStrain,
        textSize: s.textSize,
      }),
    }
  )
);

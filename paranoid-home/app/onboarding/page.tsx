"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "../../lib/store";
import { motion, AnimatePresence } from "framer-motion";

const REASONS = [
  "Stress",
  "Anxiety",
  "Sleep Issues",
  "Loneliness",
  "Work Burnout",
  "Relationship Stress",
  "Grief",
  "Just exploring"
];

const LANGUAGES = [
  "English", "Hinglish", "हिंदी (Hindi)", "தமிழ் (Tamil)", "తెలుగు (Telugu)"
];

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const { setUserName, setReasonsForVisit, setLanguagePreference, setHasCompletedOnboarding, userName, reasonsForVisit, languagePreference } = useAppStore();

  const handleNext = () => setStep(s => s + 1);
  const handleFinish = () => {
    setHasCompletedOnboarding(true);
    router.push("/chat");
  };

  const toggleReason = (r: string) => {
    if (reasonsForVisit.includes(r)) {
      setReasonsForVisit(reasonsForVisit.filter(x => x !== r));
    } else {
      setReasonsForVisit([...reasonsForVisit, r]);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden text-center cosmic-bg p-6">
      <AnimatePresence mode="wait">
        
        {step === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-center z-10"
          >
            <motion.div 
              animate={{ rotate: 360 }} 
              transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
              className="w-32 h-32 rounded-full border border-white/10 shadow-[0_0_50px_rgba(255,255,255,0.1)] flex items-center justify-center mb-8 bg-gradient-to-tr from-white/5 to-transparent backdrop-blur-3xl"
            >
              <div className="text-4xl">🌌</div>
            </motion.div>
            
            <h1 className="text-4xl md:text-5xl font-display text-white mb-4 drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">
              Paranoid Home
            </h1>
            <p className="text-white/60 text-lg md:text-xl font-light tracking-wide mb-12">
              "You don't have to carry this alone."
            </p>
            
            <button
              onClick={handleNext}
              className="px-8 py-4 rounded-full glass-strong text-white border border-white/20 hover:border-white/50 hover:bg-white/10 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] active:scale-95"
            >
              Begin your journey
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center w-full max-w-md z-10"
          >
            <h2 className="text-3xl font-display text-white mb-8">Who are you?</h2>
            
            <div className="w-full glass-strong rounded-3xl p-6 md:p-8 space-y-8 border border-white/10 text-left">
              <div>
                <label className="block text-white/70 text-sm font-mono mb-2">Patient ID (First Name)</label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="What should we call you?"
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-neon-mint focus:shadow-[0_0_10px_rgba(110,231,183,0.3)] transition-all"
                />
              </div>

              <div>
                <label className="block text-white/70 text-sm font-mono mb-4 text-center">What brings you here today?</label>
                <div className="flex flex-wrap gap-3 justify-center">
                  {REASONS.map(r => {
                    const active = reasonsForVisit.includes(r);
                    return (
                      <button
                        key={r}
                        onClick={() => toggleReason(r)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 border ${
                          active 
                            ? "bg-neon-sky/20 border-neon-sky text-neon-sky shadow-[0_0_15px_rgba(56,189,248,0.4)]" 
                            : "bg-black/20 border-white/10 text-white/50 hover:border-white/30"
                        }`}
                      >
                        {r}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              onClick={handleNext}
              disabled={!userName.trim() || reasonsForVisit.length === 0}
              className="mt-8 px-8 py-4 rounded-full glass-strong text-white border border-white/20 hover:border-white/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue gently
            </button>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="step-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center w-full max-w-md z-10"
          >
            <h2 className="text-3xl font-display text-white mb-4">How would you like to talk?</h2>
            <p className="text-white/60 mb-8">Choose the language that feels like home.</p>

            <div className="flex flex-col gap-3 w-full">
              {LANGUAGES.map(lang => {
                const active = languagePreference === lang;
                return (
                  <button
                    key={lang}
                    onClick={() => setLanguagePreference(lang)}
                    className={`w-full py-4 px-6 rounded-2xl text-left font-medium transition-all duration-300 border ${
                      active
                        ? "bg-neon-blush/20 border-neon-blush text-white shadow-[0_0_15px_rgba(244,114,182,0.4)] scale-[1.02]"
                        : "bg-black/20 border-white/10 text-white/60 hover:border-white/30 glass"
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleNext}
              className="mt-8 px-8 py-4 rounded-full glass-strong text-white border border-white/20 hover:border-white/50 transition-all"
            >
              Just one more step
            </button>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="step-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center w-full max-w-md z-10 text-left"
          >
            <div className="w-16 h-16 rounded-full bg-neon-mint/20 flex items-center justify-center shadow-[0_0_20px_rgba(110,231,183,0.3)] mb-6 mx-auto">
              <span className="text-2xl">✨</span>
            </div>
            <h2 className="text-3xl font-display text-white mb-8 text-center mx-auto">Our Promise to You</h2>

            <div className="w-full glass-strong rounded-3xl p-6 space-y-6 border border-white/10 mb-8 overflow-hidden relative">
              {[
                "Your conversations are never sold or shared.",
                "You can delete everything, anytime, instantly.",
                "This is a safe space — no judgment, ever."
              ].map((promise, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.4 + 0.2 }}
                  className="flex items-start gap-4"
                >
                   <div className="w-6 h-6 rounded-full bg-neon-mint/20 border border-neon-mint/50 flex items-center justify-center shrink-0 mt-0.5 shadow-[0_0_10px_rgba(110,231,183,0.2)]">
                      <svg className="w-4 h-4 text-neon-mint" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                   </div>
                   <p className="text-white/80 font-medium">{promise}</p>
                </motion.div>
              ))}
            </div>

            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.5 }}
              onClick={handleFinish}
              className="w-full py-5 rounded-2xl bg-gradient-to-r from-neon-purple/40 to-neon-sky/40 border border-white/20 text-white font-medium shadow-[0_0_30px_rgba(192,132,252,0.3)] hover:shadow-[0_0_50px_rgba(192,132,252,0.5)] transition-all hover:scale-[1.02] active:scale-95"
            >
              Enter your sanctuary
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

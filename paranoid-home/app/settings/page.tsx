"use client";

import { useState } from "react";
import { useAppStore } from "../../lib/store";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Settings2, Trash2, Eye, Bell, Globe, Building } from "lucide-react";

export default function SettingsPage() {
  const store = useAppStore();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleDelete = () => {
    store.clearAllData();
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen pt-24 pb-32 px-6 max-w-2xl mx-auto space-y-12">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-4xl text-white mb-2">Settings</h1>
        <p className="text-white/50 text-base">Make the sanctuary truly yours.</p>
      </motion.div>

      {/* Privacy */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xl font-display text-white/90">
          <Shield size={20} className="text-neon-mint" />
          Privacy & Data
        </h2>
        <div className="glass-strong p-6 rounded-3xl border border-white/10 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">On-Device Mode</p>
              <p className="text-white/50 text-sm mt-1">Keep everything strictly on your phone.</p>
            </div>
            <button 
              onClick={store.togglePrivacyMode}
              className={`w-12 h-6 rounded-full transition-colors relative ${store.privacyMode ? "bg-neon-mint" : "bg-white/20"}`}
            >
              <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${store.privacyMode ? "translate-x-6" : ""}`} />
            </button>
          </div>
          
          <div className="pt-6 border-t border-white/10">
            <button 
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors py-2"
            >
              <Trash2 size={18} />
              <span>Delete all my data</span>
            </button>
          </div>
        </div>
      </section>

      {/* Accessibility */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xl font-display text-white/90">
          <Eye size={20} className="text-neon-sky" />
          Accessibility
        </h2>
        <div className="glass-strong p-6 rounded-3xl border border-white/10 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">Reduced Motion</p>
              <p className="text-white/50 text-sm mt-1">Minimize animations.</p>
            </div>
            <button 
              onClick={() => store.setReducedMotion(!store.reducedMotion)}
              className={`w-12 h-6 rounded-full transition-colors relative ${store.reducedMotion ? "bg-neon-sky" : "bg-white/20"}`}
            >
              <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${store.reducedMotion ? "translate-x-6" : ""}`} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">Low Eye-Strain</p>
              <p className="text-white/50 text-sm mt-1">Increases contrast gently.</p>
            </div>
            <button 
              onClick={() => store.setLowEyeStrain(!store.lowEyeStrain)}
              className={`w-12 h-6 rounded-full transition-colors relative ${store.lowEyeStrain ? "bg-neon-sky" : "bg-white/20"}`}
            >
              <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${store.lowEyeStrain ? "translate-x-6" : ""}`} />
            </button>
          </div>

          <div>
            <p className="text-white font-medium mb-3">Text Size</p>
            <div className="flex gap-3">
              {(["normal", "large", "xlarge"] as const).map(size => (
                <button
                  key={size}
                  onClick={() => store.setTextSize(size)}
                  className={`flex-1 py-2 rounded-xl border capitalize ${store.textSize === size ? "bg-neon-sky/20 border-neon-sky text-neon-sky" : "bg-black/20 border-white/10 text-white/60"}`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Language */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xl font-display text-white/90">
          <Globe size={20} className="text-neon-pink" />
          Language
        </h2>
        <div className="glass-strong p-6 rounded-3xl border border-white/10">
           <div className="flex flex-wrap gap-3">
              {["English", "Hinglish", "हिंदी (Hindi)", "தமிழ் (Tamil)", "తెలుగు (Telugu)"].map(lang => (
                <button
                  key={lang}
                  onClick={() => store.setLanguagePreference(lang)}
                  className={`px-4 py-2 rounded-full border ${store.languagePreference === lang ? "bg-neon-pink/20 border-neon-pink text-neon-pink" : "bg-black/20 border-white/10 text-white/60"}`}
                >
                  {lang}
                </button>
              ))}
           </div>
        </div>
      </section>

      {/* Notifications */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xl font-display text-white/90">
          <Bell size={20} className="text-white/40" />
          Notifications
          <span className="ml-2 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider bg-white/10 text-white/50">Coming Soon</span>
        </h2>
        <div className="glass-strong p-6 rounded-3xl border border-white/10 opacity-50 pointer-events-none space-y-4">
          <div className="flex justify-between items-center"><p>Proactive Wellness Shield alerts</p></div>
          <div className="flex justify-between items-center"><p>Weekly letter reminder</p></div>
        </div>
      </section>

      {/* Enterprise */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xl font-display text-white/90">
          <Building size={20} className="text-neon-blush" />
          Enterprise Integration
        </h2>
        <div className="glass-strong p-6 rounded-3xl border border-white/10 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white font-medium">B2B Mode</p>
              <p className="text-white/50 text-sm mt-1">Enable corporate reporting and features.</p>
            </div>
            <button 
              onClick={() => store.setEnterpriseMode(!store.enterpriseMode)}
              className={`w-12 h-6 rounded-full transition-colors relative ${store.enterpriseMode ? "bg-neon-blush" : "bg-white/20"}`}
            >
              <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${store.enterpriseMode ? "translate-x-6" : ""}`} />
            </button>
          </div>
          <AnimatePresence>
            {store.enterpriseMode && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="pt-4 border-t border-white/10 overflow-hidden">
                <label className="block text-white/70 text-sm mb-2">Corporate Brand Name</label>
                <input
                  type="text"
                  value={store.enterpriseBrand}
                  onChange={e => store.setEnterpriseBrand(e.target.value)}
                  className="w-full bg-black/30 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-neon-blush"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass p-8 rounded-3xl max-w-sm w-full border border-white/10 text-center"
            >
              <div className="w-16 h-16 rounded-full bg-red-500/20 mx-auto flex items-center justify-center mb-6">
                <Trash2 size={32} className="text-red-400" />
              </div>
              <h3 className="text-2xl font-display text-white mb-3">Delete Everything?</h3>
              <p className="text-white/60 mb-8 leading-relaxed">
                This will erase all your sessions, habits, and preferences from this device. Once gone, it cannot be undone.
              </p>
              <div className="space-y-3">
                <button 
                  onClick={handleDelete}
                  className="w-full py-4 rounded-xl bg-red-500/20 text-red-300 border border-red-500/30 hover:bg-red-500/30 transition-colors font-medium"
                >
                  Yes, erase the void
                </button>
                <button 
                  onClick={() => setShowDeleteConfirm(false)}
                  className="w-full py-4 rounded-xl glass-strong text-white border border-white/20 hover:bg-white/10 transition-colors"
                >
                  Nevermind, keep it safe
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { Heart, Moon, Zap } from "lucide-react";

interface WearableData {
  hrv: number;
  heartRate: number;
  sleepHours: number;
  sleepQuality: "poor" | "fair" | "good";
  stressScore: number;
}

const stressColor = (score: number) =>
  score < 40 ? "text-mint-400" : score < 70 ? "text-yellow-400" : "text-red-400";

const qualityGlyph = (q: string) =>
  q === "good" ? "✦" : q === "fair" ? "◈" : "◇";

export default function WellnessBar({ wearable }: { wearable: WearableData }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
      className="flex gap-3 px-4 py-2 overflow-x-auto hide-scrollbar flex-shrink-0"
      style={{ background: "rgba(255,255,255,0.02)", borderBottom: "1px solid rgba(255,255,255,0.04)" }}
    >
      {/* Heart Rate */}
      <div className="glass px-3 py-1.5 rounded-xl neon-border-pink flex items-center gap-2 flex-shrink-0">
        <Heart size={11} className="text-pink-400 fill-current animate-pulse-soft" />
        <span className="text-xs text-white/60 font-mono">{wearable.heartRate} bpm</span>
      </div>

      {/* HRV */}
      <div className="glass px-3 py-1.5 rounded-xl neon-border-blue flex items-center gap-2 flex-shrink-0">
        <Zap size={11} className="text-blue-400" />
        <span className="text-xs text-white/60 font-mono">HRV {wearable.hrv}ms</span>
      </div>

      {/* Sleep */}
      <div className="glass px-3 py-1.5 rounded-xl neon-border-purple flex items-center gap-2 flex-shrink-0">
        <Moon size={11} className="text-purple-400" />
        <span className="text-xs text-white/60 font-mono">
          {wearable.sleepHours}h {qualityGlyph(wearable.sleepQuality)}
        </span>
      </div>

      {/* Stress */}
      <div className="glass px-3 py-1.5 rounded-xl flex items-center gap-2 flex-shrink-0"
        style={{ border: `1px solid ${wearable.stressScore > 70 ? "rgba(239,68,68,0.3)" : "rgba(255,255,255,0.08)"}` }}>
        <span className="text-xs text-white/40 font-mono">Stress</span>
        <span className={`text-xs font-mono font-semibold ${stressColor(wearable.stressScore)}`}>
          {wearable.stressScore}%
        </span>
      </div>

      {/* Wellness Shield */}
      <div className="glass px-3 py-1.5 rounded-xl neon-border-mint flex items-center gap-2 flex-shrink-0">
        <span className="text-xs text-mint-400 font-mono">🛡 Shield Active</span>
      </div>
    </motion.div>
  );
}

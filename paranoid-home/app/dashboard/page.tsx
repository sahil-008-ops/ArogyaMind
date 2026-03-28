"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  ArrowLeft, Star, Sparkles, TrendingUp, Calendar,
  Heart, Moon, Zap, Shield, RefreshCw, Award
} from "lucide-react";
import { useAppStore, AppState } from "@/lib/store";
import { format, parseISO } from "date-fns";

// Wellness Orbit
function WellnessOrbit({ stressScore, hrv, sleepHours }: {
  stressScore: number; hrv: number; sleepHours: number;
}) {
  const wellness = Math.round(100 - (stressScore * 0.5) + (hrv * 0.3) + (sleepHours * 3));
  const clamped = Math.min(100, Math.max(0, wellness));

  const color = clamped > 75 ? "#34D399" : clamped > 50 ? "#60A5FA" : clamped > 30 ? "#F472B6" : "#F59E0B";

  return (
    <div className="glass-strong neon-border-purple p-6 rounded-3xl">
      <p className="text-xs font-mono tracking-wider text-white/40 uppercase mb-4">Monthly Wellness Orbit</p>

      <div className="relative w-48 h-48 mx-auto">
        {/* Rings */}
        {[0.9, 0.75, 0.6].map((scale, i) => (
          <div
            key={i}
            className="absolute inset-0 rounded-full"
            style={{
              transform: `scale(${scale})`,
              border: `1px solid rgba(167,139,250,${0.08 + i * 0.04})`,
            }}
          />
        ))}

        {/* Progress Arc (SVG) */}
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r="80" fill="none" stroke="rgba(167,139,250,0.1)" strokeWidth="6" />
          <motion.circle
            cx="100" cy="100" r="80"
            fill="none"
            stroke={color}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 80}`}
            initial={{ strokeDashoffset: 2 * Math.PI * 80 }}
            animate={{ strokeDashoffset: 2 * Math.PI * 80 * (1 - clamped / 100) }}
            transition={{ duration: 2, ease: "easeOut", delay: 0.5 }}
            style={{ filter: `drop-shadow(0 0 8px ${color})` }}
          />
        </svg>

        {/* Center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.p
            className="text-4xl font-display"
            style={{ color }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
          >
            {clamped}
          </motion.p>
          <p className="text-white/40 text-xs font-mono mt-1">wellness</p>
        </div>

        {/* Orbiting elements */}
        {[
          { emoji: "💙", delay: 0, r: 88 },
          { emoji: "✨", delay: 3, r: 80 },
          { emoji: "🌿", delay: 6, r: 92 },
        ].map((el, i) => (
          <motion.div
            key={i}
            className="absolute text-sm"
            style={{ top: "50%", left: "50%", marginTop: "-10px", marginLeft: "-10px" }}
            animate={{ rotate: 360 }}
            transition={{ duration: 8 + i * 3, repeat: Infinity, ease: "linear", delay: el.delay }}
            transformTemplate={({ rotate }) =>
              `rotate(${rotate}) translateX(${el.r}px) rotate(-${rotate})`
            }
          >
            {el.emoji}
          </motion.div>
        ))}
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 mt-6">
        {[
          { label: "HRV", value: `${hrv}ms`, color: "text-blue-400", icon: Zap },
          { label: "Sleep", value: `${sleepHours}h`, color: "text-purple-400", icon: Moon },
          { label: "Stress", value: `${stressScore}%`, color: stressScore > 60 ? "text-red-400" : "text-mint-400", icon: Heart },
        ].map(({ label, value, color, icon: Icon }) => (
          <div key={label} className="glass rounded-2xl p-3 text-center">
            <Icon size={14} className={`${color} mx-auto mb-1`} />
            <p className={`text-sm font-semibold ${color}`}>{value}</p>
            <p className="text-white/35 text-xs">{label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Star constellation
function StarGalaxy({ stars }: { stars: AppState["habitStars"] }) {
  const POSITIONS = [
    { x: 20, y: 30 }, { x: 50, y: 15 }, { x: 80, y: 35 },
    { x: 35, y: 60 }, { x: 65, y: 65 }, { x: 15, y: 75 },
    { x: 85, y: 70 }, { x: 50, y: 85 }, { x: 30, y: 45 },
    { x: 70, y: 45 },
  ];

  return (
    <div className="glass-strong neon-border-mint p-6 rounded-3xl">
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs font-mono tracking-wider text-white/40 uppercase">Habit Galaxy</p>
        <span className="glass px-2 py-1 rounded-full text-xs text-yellow-400 font-mono">
          ⭐ {stars.length} stars
        </span>
      </div>

      <div className="relative h-48 rounded-2xl overflow-hidden"
        style={{ background: "radial-gradient(ellipse at center, rgba(6,8,30,0.8), rgba(6,8,20,1))" }}>

        {stars.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="text-4xl mb-2">🌌</p>
            <p className="text-white/30 text-xs text-center">Your constellation is waiting.<br />Complete habits to earn calm stars.</p>
          </div>
        ) : (
          <>
            {/* Constellation lines */}
            {stars.length > 1 && (
              <svg className="absolute inset-0 w-full h-full">
                {stars.slice(0, Math.min(stars.length - 1, POSITIONS.length - 1)).map((_, i) => (
                  <motion.line
                    key={i}
                    x1={`${POSITIONS[i].x}%`} y1={`${POSITIONS[i].y}%`}
                    x2={`${POSITIONS[i + 1].x}%`} y2={`${POSITIONS[i + 1].y}%`}
                    stroke="rgba(167,139,250,0.2)"
                    strokeWidth="0.5"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: i * 0.2, duration: 0.5 }}
                  />
                ))}
              </svg>
            )}

            {/* Stars */}
            {stars.slice(0, POSITIONS.length).map((star, i) => (
              <motion.div
                key={star.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.1, type: "spring" }}
                className="absolute cursor-pointer group"
                style={{
                  left: `${POSITIONS[i].x}%`,
                  top: `${POSITIONS[i].y}%`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <div
                  className="w-4 h-4 rounded-full flex items-center justify-center animate-star-twinkle"
                  style={{
                    background: "rgba(250,204,21,0.9)",
                    boxShadow: "0 0 8px rgba(250,204,21,0.8), 0 0 20px rgba(250,204,21,0.3)",
                    animationDelay: `${i * 0.5}s`,
                  }}
                >
                  <Star size={8} className="text-yellow-900 fill-current" />
                </div>

                {/* Tooltip */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                  <div className="glass px-2 py-1 rounded-lg text-xs text-white/70 whitespace-nowrap border border-yellow-400/20">
                    {star.habit.slice(0, 30)}...
                  </div>
                </div>
              </motion.div>
            ))}
          </>
        )}
      </div>

      {stars.length > 0 && (
        <p className="text-white/35 text-xs text-center mt-3">
          Constellation: {stars[stars.length - 1]?.constellation}
        </p>
      )}
    </div>
  );
}

// Session timeline
function SessionTimeline({ sessions }: { sessions: AppState["sessions"] }) {
  return (
    <div className="glass-strong neon-border-blue p-6 rounded-3xl">
      <p className="text-xs font-mono tracking-wider text-white/40 uppercase mb-4 flex items-center gap-2">
        <Calendar size={12} className="text-blue-400" /> Session History
      </p>

      {sessions.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-white/25 text-sm">No sessions yet.<br />Start your first conversation.</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {[...sessions].reverse().map((session, i) => (
            <motion.div
              key={session.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center gap-3 glass p-3 rounded-2xl border border-white/5"
            >
              <div className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ background: session.reportGenerated ? "#34D399" : "#60A5FA" }} />
              <div className="flex-1 min-w-0">
                <p className="text-white/70 text-sm font-medium">
                  Session · {session.messages.length} exchanges
                </p>
                <p className="text-white/30 text-xs">
                  {format(parseISO(session.startedAt), "dd MMM yyyy, h:mm a")}
                </p>
              </div>
              {session.reportGenerated && (
                <span className="text-mint-400 text-xs font-mono">PDF ✓</span>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { wearableData, refreshWearableData, habitStars, sessions, userId } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  return (
    <div className="min-h-screen px-4 py-6 max-w-2xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div className="flex items-center gap-3">
          <Link href="/chat" className="text-white/40 hover:text-white/70 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="font-display text-xl text-white/90">Wellness Orbit</h1>
            <p className="text-white/35 text-xs">Your personal constellation, {userId}</p>
          </div>
        </div>
        <motion.button
          whileHover={{ rotate: 180 }}
          transition={{ duration: 0.4 }}
          onClick={refreshWearableData}
          className="glass p-2 rounded-xl text-white/40 hover:text-white/80 transition-colors neon-border-blue"
          title="Refresh wearable data"
        >
          <RefreshCw size={16} />
        </motion.button>
      </motion.div>

      {/* Proactive Banner (high stress) */}
      <AnimatePresence>
        {wearableData.stressScore > 70 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="glass mb-6 px-4 py-3 rounded-2xl border border-orange-500/30 flex items-center gap-3"
          >
            <Shield size={16} className="text-orange-400 flex-shrink-0" />
            <p className="text-orange-300 text-sm">
              Your Wellness Shield noticed elevated stress. A gentle chat might help. 💙
            </p>
            <Link href="/chat" className="ml-auto flex-shrink-0">
              <button className="glass px-3 py-1.5 rounded-xl text-xs text-white/60 hover:text-white/90 border border-orange-500/20 transition-all">
                Chat now
              </button>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cards */}
      <div className="space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <WellnessOrbit
            stressScore={wearableData.stressScore}
            hrv={wearableData.hrv}
            sleepHours={wearableData.sleepHours}
          />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <StarGalaxy stars={habitStars} />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <SessionTimeline sessions={sessions} />
        </motion.div>

        {/* Stats summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-2 gap-4"
        >
          <div className="glass-strong neon-border-pink p-4 rounded-3xl text-center">
            <Award size={20} className="text-pink-400 mx-auto mb-2" />
            <p className="text-2xl font-display text-white/90">{sessions.length}</p>
            <p className="text-white/40 text-xs mt-1">Sessions Completed</p>
          </div>
          <div className="glass-strong neon-border-mint p-4 rounded-3xl text-center">
            <Star size={20} className="text-yellow-400 mx-auto mb-2 fill-current" />
            <p className="text-2xl font-display text-white/90">{habitStars.length}</p>
            <p className="text-white/40 text-xs mt-1">Calm Stars Earned</p>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
          <Link href="/chat">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="w-full btn-primary py-4 text-base flex items-center justify-center gap-2"
            >
              <Sparkles size={18} />
              Continue Your Journey 🌌
            </motion.button>
          </Link>
        </motion.div>
      </div>

      <p className="text-center text-white/15 text-xs font-mono mt-8">
        Paranoid Home · DPDP 2023 · Not medical advice
      </p>
    </div>
  );
}

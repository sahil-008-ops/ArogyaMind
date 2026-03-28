"use client";

import { useAppStore } from "../../lib/store";
import { motion } from "framer-motion";
import { Users, TrendingDown, LayoutDashboard, Brain, Activity } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function EnterpriseDashboard() {
  const { enterpriseMode, enterpriseBrand } = useAppStore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!enterpriseMode) {
      router.push("/");
    }
  }, [enterpriseMode, router]);

  if (!mounted || !enterpriseMode) return null;

  return (
    <div className="min-h-screen pt-24 pb-32 px-6 max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-end mb-12">
        <div>
          <p className="text-neon-blush text-sm font-mono tracking-wider uppercase mb-2">B2B Mode Active</p>
          <h1 className="font-display text-4xl text-white">{enterpriseBrand} Analytics</h1>
          <p className="text-white/50 text-base mt-2">Aggregated, anonymous employee wellness metrics.</p>
        </div>
        <Link href="/">
          <button className="glass px-4 py-2 rounded-xl text-white/50 hover:text-white transition-colors text-sm">
            Exit
          </button>
        </Link>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {[
          { icon: Users, label: "Total Sessions", value: "1,248", color: "neon-blush" },
          { icon: Brain, label: "Avg Stress Score", value: "62/100", color: "neon-sky" },
          { icon: TrendingDown, label: "Burnout Risk Alert", value: "-14%", color: "neon-mint", suffix: "vs last mo" },
          { icon: Activity, label: "Habit Completion", value: "78%", color: "neon-purple" },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`glass-strong p-6 rounded-3xl border border-white/10`}
          >
            <div className={`w-10 h-10 rounded-xl bg-${stat.color}/20 flex items-center justify-center mb-4`}>
              <stat.icon size={20} className={`text-${stat.color}`} />
            </div>
            <p className="text-white/60 text-sm mb-1">{stat.label}</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-display text-white/90">{stat.value}</span>
              {stat.suffix && <span className="text-xs text-white/40">{stat.suffix}</span>}
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-strong p-8 rounded-3xl border border-white/10"
      >
        <h2 className="text-xl font-display text-white mb-6 flex items-center gap-2">
          <LayoutDashboard size={20} className="text-neon-purple" />
          Top 3 Discussed Themes
        </h2>
        
        <div className="space-y-4">
          {[
            { theme: "Work Burnout & Deadlines", percent: 45, color: "#c084fc" },
            { theme: "Sleep Disturbances", percent: 28, color: "#93c5fd" },
            { theme: "Interpersonal Conflict", percent: 12, color: "#86efac" }
          ].map((theme, i) => (
            <div key={theme.theme}>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-white/80">{theme.theme}</span>
                <span className="text-white/50">{theme.percent}%</span>
              </div>
              <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${theme.percent}%` }}
                  transition={{ delay: 0.6 + i * 0.2, duration: 1, ease: "easeOut" }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: theme.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

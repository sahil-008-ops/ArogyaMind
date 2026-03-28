"use client";

import { motion } from "framer-motion";
import { useState } from "react";

const MOODS = [
  { score: 1, emoji: "🌑", label: "Numb", glow: "rgba(100,116,139,0.5)" },
  { score: 2, emoji: "😔", label: "Low", glow: "rgba(148,163,184,0.5)" },
  { score: 3, emoji: "😟", label: "Anxious", glow: "rgba(248,113,113,0.4)" },
  { score: 4, emoji: "😐", label: "Okay", glow: "rgba(156,163,175,0.4)" },
  { score: 5, emoji: "🌤", label: "Hopeful", glow: "rgba(250,204,21,0.4)" },
  { score: 6, emoji: "😊", label: "Good", glow: "rgba(52,211,153,0.4)" },
  { score: 7, emoji: "✨", label: "Great", glow: "rgba(167,139,250,0.5)" },
];

interface EmotionCheckInProps {
  onSelect: (score: number, label: string) => void;
}

export default function EmotionCheckIn({ onSelect }: EmotionCheckInProps) {
  const [selected, setSelected] = useState<number | null>(null);

  const handleSelect = (idx: number, score: number, label: string) => {
    setSelected(idx);
    setTimeout(() => {
      onSelect(score, label);
    }, 600); // Wait for micro-animation
  };

  return (
    <motion.div 
      initial={{ scale: 0.9, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.9, opacity: 0, y: -20 }}
      className="max-w-md mx-auto my-6 p-6 glass-strong rounded-3xl border border-white/10 text-center relative overflow-hidden"
    >
      <h3 className="font-display text-xl text-white/90 mb-6">How are you feeling right now?</h3>
      
      {/* Soft arc layout using absolute positioning simulation / flex wrap for mobile */}
      <div className="flex flex-wrap justify-center gap-3 md:gap-4 pb-2 relative z-10 w-full">
        {MOODS.map((mood, i) => {
          const isSelected = selected === i;
          
          return (
             <motion.button
               key={mood.score}
               whileHover={{ scale: 1.1 }}
               whileTap={{ scale: 0.9 }}
               onClick={() => handleSelect(i, mood.score, mood.label)}
               className={`group relative flex flex-col items-center justify-center p-2 rounded-2xl transition-all duration-300 ${
                 isSelected ? "bg-white/10" : "hover:bg-white/5"
               }`}
             >
                {isSelected && (
                  <motion.div 
                    layoutId="emotion-glow"
                    className="absolute inset-0 rounded-2xl -z-10"
                    style={{ background: `radial-gradient(circle, ${mood.glow}, transparent 80%)` }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, scale: 1.2 }}
                    transition={{ duration: 0.4 }}
                  />
                )}
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl transition-all duration-300 ${
                  isSelected ? "bg-white/20 shadow-lg scale-110 border border-white/30" : "bg-black/20 border border-white/5"
                }`}
                style={isSelected ? { boxShadow: `0 0 20px ${mood.glow}`} : {}}
                >
                  {mood.emoji}
                </div>
                <span className={`text-xs mt-2 font-medium transition-colors ${isSelected ? "text-white" : "text-white/40"}`}>
                  {mood.label}
                </span>
             </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

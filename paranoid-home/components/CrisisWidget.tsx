"use client";

import { motion } from "framer-motion";
import { Phone, Heart, X } from "lucide-react";

interface Props {
  onClose: () => void;
}

const HELPLINES = [
  { name: "iCall", number: "9152987821", desc: "Trained counsellors, Mon–Sat" },
  { name: "Vandrevala Foundation", number: "1860-2662-345", desc: "24/7 free helpline" },
  { name: "SNEHI", number: "044-24640050", desc: "Emotional support helpline" },
];

export default function CrisisWidget({ onClose }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4 py-6"
      style={{ background: "rgba(6,8,20,0.9)", backdropFilter: "blur(12px)" }}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="w-full max-w-md glass-strong rounded-3xl overflow-hidden"
        style={{ border: "1px solid rgba(239,68,68,0.3)", boxShadow: "0 0 40px rgba(239,68,68,0.15)" }}
      >
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-white/5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center animate-breathe">
                <Heart size={18} className="text-red-400 fill-current" />
              </div>
              <div>
                <h3 className="font-display text-lg text-white/90">You're Not Alone</h3>
                <p className="text-white/45 text-xs">Real human support is one call away</p>
              </div>
            </div>
            <button onClick={onClose} className="text-white/30 hover:text-white/60 transition-colors">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Message */}
        <div className="px-6 py-4">
          <p className="text-white/70 text-sm leading-relaxed">
            What you're feeling matters deeply. You deserve real support right now — 
            gentle, trained, and free. Please reach out:
          </p>
        </div>

        {/* Helplines */}
        <div className="px-6 pb-4 space-y-3">
          {HELPLINES.map(hl => (
            <motion.a
              key={hl.name}
              href={`tel:${hl.number}`}
              whileHover={{ scale: 1.02, x: 4 }}
              className="flex items-center gap-4 glass p-4 rounded-2xl border border-red-500/20 hover:border-red-500/40 transition-all"
            >
              <div className="w-10 h-10 rounded-full bg-red-500/15 flex items-center justify-center flex-shrink-0">
                <Phone size={16} className="text-red-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white/85 text-sm font-semibold">{hl.name}</p>
                <p className="text-white/40 text-xs">{hl.desc}</p>
              </div>
              <p className="text-red-400 font-mono text-sm font-semibold">{hl.number}</p>
            </motion.a>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 pb-6">
          <button
            onClick={onClose}
            className="w-full glass py-3 rounded-2xl text-white/50 text-sm hover:text-white/80 transition-colors"
          >
            I'm safe — continue session
          </button>
          <p className="text-white/25 text-xs text-center mt-3">
            Emergency? Call 112 immediately.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "../lib/store";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart, Star, Shield, Brain, ArrowRight,
  Sparkles, Moon, Wind, Waves
} from "lucide-react";

const PARTICLES = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  delay: Math.random() * 8,
  duration: 8 + Math.random() * 6,
  color: ["rgba(167,139,250,0.6)", "rgba(96,165,250,0.6)", "rgba(244,114,182,0.6)", "rgba(52,211,153,0.5)"][i % 4],
}));

const FEATURES = [
  {
    icon: Brain,
    title: "AI Counsellor",
    desc: "A warm, empathetic companion that listens without judgment — available any hour of day or night.",
    color: "neon-border-purple",
    glow: "rgba(167,139,250,0.2)",
  },
  {
    icon: Shield,
    title: "Wellness Shield",
    desc: "Proactive monitoring and gentle check-ins. Your mental health — tracked and cared for, softly.",
    color: "neon-border-blue",
    glow: "rgba(96,165,250,0.2)",
  },
  {
    icon: Star,
    title: "Habit Galaxy",
    desc: "Earn calm stars and grow your personal wellness constellation — one micro-habit at a time.",
    color: "neon-border-mint",
    glow: "rgba(52,211,153,0.2)",
  },
  {
    icon: Heart,
    title: "Session Reports",
    desc: "Professional, structured PDF reports after every session — shareable with your healthcare team.",
    color: "neon-border-pink",
    glow: "rgba(244,114,182,0.2)",
  },
];

const TESTIMONIALS = [
  {
    quote: "Like visiting a quiet temple at 2 AM. Paranoid Home never judges, only listens.",
    name: "Priya M.",
    role: "Software Engineer, Bengaluru",
  },
  {
    quote: "The calm after monsoon rain — that's what every session feels like.",
    name: "Arjun K.",
    role: "Student, IIT Delhi",
  },
  {
    quote: "Finally, a mental health tool that understands the Indian experience.",
    name: "Sneha R.",
    role: "HR Manager, Mumbai",
  },
];

export default function HomePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const { hasCompletedOnboarding } = useAppStore();

  useEffect(() => {
    setMounted(true);
    if (!hasCompletedOnboarding) {
      router.replace("/onboarding");
      return;
    }
    const t = setInterval(() => setTestimonialIdx(i => (i + 1) % TESTIMONIALS.length), 5000);
    return () => clearInterval(t);
  }, [hasCompletedOnboarding, router]);

  if (!mounted || !hasCompletedOnboarding) return null;

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Floating Particles */}
      {PARTICLES.map(p => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: `${p.x}%`,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            width: p.id % 3 === 0 ? "3px" : "2px",
            height: p.id % 3 === 0 ? "3px" : "2px",
          }}
        />
      ))}

      {/* Nav */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
      >
        <div className="max-w-6xl mx-auto glass px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center animate-breathe">
              <Sparkles size={14} className="text-white" />
            </div>
            <span className="font-display text-lg text-white/90 tracking-wide">
              Paranoid Home
            </span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-white/60">
            <Link href="/dashboard" className="hover:text-white/90 transition-colors">Dashboard</Link>
            <Link href="/chat" className="hover:text-white/90 transition-colors">Chat</Link>
            <span className="text-white/30">|</span>
            <span className="text-white/40 font-mono text-xs tracking-wider">DPDP 2023 ✓</span>
          </div>
          <Link href="/chat">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary text-sm py-2 px-5"
            >
              Begin Session
            </motion.button>
          </Link>
        </div>
      </motion.nav>

      {/* Hero */}
      <section className="min-h-screen flex flex-col items-center justify-center px-6 pt-24 pb-16 text-center">
        {/* Orbit Visual */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="relative w-48 h-48 mb-12"
        >
          {/* Core */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="w-24 h-24 rounded-full"
              style={{
                background: "radial-gradient(circle, rgba(167,139,250,0.6), rgba(96,165,250,0.3), transparent)",
                boxShadow: "0 0 40px rgba(167,139,250,0.5), 0 0 80px rgba(167,139,250,0.2)",
              }}
            >
              <div className="w-full h-full flex items-center justify-center">
                <Moon size={32} className="text-white/80" />
              </div>
            </motion.div>
          </div>

          {/* Ring 1 */}
          <div
            className="absolute inset-4 rounded-full"
            style={{ border: "1px solid rgba(167,139,250,0.2)" }}
          />
          {/* Ring 2 */}
          <div
            className="absolute inset-0 rounded-full"
            style={{ border: "1px solid rgba(96,165,250,0.1)" }}
          />

          {/* Orbiting dots */}
          {[
            { color: "#F472B6", delay: 0, ring: 0 },
            { color: "#34D399", delay: 2, ring: 4 },
            { color: "#60A5FA", delay: 4, ring: 8 },
          ].map((dot, i) => (
            <motion.div
              key={i}
              className="absolute w-3 h-3 rounded-full"
              style={{
                background: dot.color,
                boxShadow: `0 0 8px ${dot.color}`,
                top: "50%",
                left: "50%",
                marginTop: "-6px",
                marginLeft: "-6px",
              }}
              animate={{ rotate: 360 }}
              transition={{
                duration: 6 + i * 2,
                repeat: Infinity,
                ease: "linear",
                delay: dot.delay,
              }}
              transformTemplate={({ rotate }) =>
                `rotate(${rotate}) translateX(${60 + dot.ring}px) rotate(-${rotate})`
              }
            />
          ))}
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          <p className="text-xs tracking-wider-3 text-white/40 uppercase mb-4 font-mono">
            🌌 &nbsp; India's Gentle & Futuristic Mental Health Companion
          </p>
          <h1 className="font-display text-5xl md:text-7xl mb-6 leading-tight">
            <span className="text-white/90">Your </span>
            <span className="text-gradient-cosmos">calm</span>
            <span className="text-white/90"> digital</span>
            <br />
            <span className="text-gradient-pink">sanctuary</span>
            <span className="text-white/90">.</span>
          </h1>
          <p className="text-white/60 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10">
            Warm, empathetic AI counselling conversations — guided by cultural wisdom,
            powered by clinical responsibility. Available whenever you need.
          </p>
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="flex flex-col sm:flex-row gap-4"
        >
          <Link href="/chat">
            <motion.button
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary flex items-center gap-2 text-base px-8 py-4"
            >
              <Sparkles size={18} />
              Begin Your Journey
              <ArrowRight size={16} />
            </motion.button>
          </Link>
          <Link href="/dashboard">
            <motion.button
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              className="btn-cosmos flex items-center gap-2 text-base px-8 py-4"
            >
              <Waves size={16} />
              View Wellness Orbit
            </motion.button>
          </Link>
        </motion.div>

        {/* Trust badges */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="flex flex-wrap justify-center gap-4 mt-12 text-xs text-white/35 font-mono tracking-wider"
        >
          {["DPDP 2023", "Mental Healthcare Act 2017", "ISO 27001", "SOC 2", "HIPAA-Ready"].map(badge => (
            <span key={badge} className="glass px-3 py-1 rounded-full neon-border-purple">
              ✓ {badge}
            </span>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section className="px-6 py-24 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <p className="text-xs tracking-wider-3 text-white/40 uppercase font-mono mb-3">✦ Features</p>
          <h2 className="font-display text-4xl md:text-5xl text-white/90 mb-4">
            A wellness pod built for <span className="text-gradient-pink">you</span>.
          </h2>
          <p className="text-white/50 text-lg max-w-xl mx-auto">
            Every feature designed with gentleness, privacy, and cultural resonance at its core.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className={`glass p-6 ${f.color} transition-all duration-300`}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4"
                style={{ background: f.glow, border: "1px solid rgba(255,255,255,0.1)" }}
              >
                <f.icon size={22} className="text-white/80" />
              </div>
              <h3 className="font-display text-xl text-white/90 mb-2">{f.title}</h3>
              <p className="text-white/55 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-6 py-24">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-xs tracking-wider-3 text-white/40 uppercase font-mono mb-10">✦ Voices from the Constellation</p>
          <AnimatePresence mode="wait">
            <motion.div
              key={testimonialIdx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="glass-strong neon-border-purple p-8 rounded-3xl"
            >
              <p className="font-display text-2xl text-white/85 italic mb-6 leading-relaxed">
                "{TESTIMONIALS[testimonialIdx].quote}"
              </p>
              <p className="text-white/60 text-sm font-semibold">{TESTIMONIALS[testimonialIdx].name}</p>
              <p className="text-white/35 text-xs mt-1">{TESTIMONIALS[testimonialIdx].role}</p>
            </motion.div>
          </AnimatePresence>
          <div className="flex justify-center gap-2 mt-6">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => setTestimonialIdx(i)}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  i === testimonialIdx ? "bg-purple-400 w-6" : "bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-6 py-24 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="glass-strong neon-border-purple max-w-2xl mx-auto p-12 rounded-4xl"
          style={{ boxShadow: "0 0 60px rgba(167,139,250,0.15)" }}
        >
          <Wind size={32} className="text-purple-400 mx-auto mb-4 animate-float" />
          <h2 className="font-display text-4xl text-white/90 mb-4">
            Your wellness orbit is waiting.
          </h2>
          <p className="text-white/55 mb-8 leading-relaxed">
            Like the calm after monsoon rain — step inside. No pressure, no judgment.<br />
            Just a quiet space to breathe and be heard.
          </p>
          <Link href="/chat">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary text-base px-10 py-4"
            >
              <Sparkles size={18} className="inline mr-2" />
              Begin Session &nbsp; 🌌
            </motion.button>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-white/25 text-xs font-mono tracking-wider border-t border-white/5">
        <p>© 2026 Paranoid Home &nbsp;·&nbsp; Made with ♡ for Indian minds &nbsp;·&nbsp; Privacy-First &nbsp;·&nbsp; DPDP 2023 Compliant</p>
        <p className="mt-2 text-white/15">This platform is not a substitute for professional medical advice.</p>
      </footer>
    </div>
  );
}

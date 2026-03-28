"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useChat } from "ai/react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Send, Sparkles, ArrowLeft, FileText, Phone,
  AlertTriangle, Shield, Lock, ChevronDown,
  Mic, MoreVertical, Star
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { WELCOME_MESSAGE, parseReport } from "@/lib/counsellor";
import { v4 as uuidv4 } from "uuid";
import { format } from "date-fns";
import ReportModal from "@/components/ReportModal";
import CrisisWidget from "@/components/CrisisWidget";
import WellnessBar from "@/components/WellnessBar";
import EmotionCheckIn from "@/components/EmotionCheckIn";
import VoiceInput from "@/components/VoiceInput";

export default function ChatPage() {
  const {
    userId, userName, startNewSession, currentSessionId,
    addMessage, getCurrentMessages, markReportGenerated,
    showCrisisWidget, setCrisisWidget, wearableData,
    addHabitStar, privacyMode
  } = useAppStore();

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [reportData, setReportData] = useState<ReturnType<typeof parseReport>>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [proactiveShown, setProactiveShown] = useState(false);
  const [hasSelectedMood, setHasSelectedMood] = useState(false);
  const [moodContext, setMoodContext] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Init session
  useEffect(() => {
    const id = startNewSession();
    setSessionId(id);
  }, []);

  const {
    messages, input, setInput, handleInputChange, handleSubmit,
    isLoading, setMessages, append
  } = useChat({
    api: "/api/chat",
    body: {
      language: useAppStore.getState().languagePreference,
      intention: useAppStore.getState().intentionForNextSession,
    },
    initialMessages: [],
    onFinish: (message) => {
      if (!sessionId) return;

      // Store in zustand
      addMessage(sessionId, {
        id: message.id,
        role: "assistant",
        content: message.content,
        timestamp: new Date(),
      });

      // Crisis detection
      if (message.content.includes("[CRISIS_FLAG]")) {
        setCrisisWidget(true);
      }

      // Report detection
      if (message.content.includes("---REPORT_START---")) {
        const parsed = parseReport(message.content);
        if (parsed) {
          setReportData({
            ...parsed,
            patientId: userId,
            date: format(new Date(), "dd/MM/yyyy"),
          });
          setShowReport(true);
          markReportGenerated(sessionId);
        }
      }
    },
    onError: (error) => {
      console.error("Chat error:", error);
    },
  });

  // Proactive wellness check
  useEffect(() => {
    if (!proactiveShown && messages.length === 1 && wearableData.stressScore > 70) {
      const timer = setTimeout(() => {
        setMessages(prev => [
          ...prev,
          {
            id: uuidv4(),
            role: "assistant",
            content: `💙 I gently noticed something — your stress signals have been elevated lately. Like a monsoon cloud building up before the rain, sometimes the body carries what the mind hasn't had space to process yet.\n\nWould you like to take a moment and share what's been weighing on you?`,
          }
        ]);
        setProactiveShown(true);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [messages.length, wearableData.stressScore]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Show scroll button
  const handleScroll = useCallback(() => {
    const el = chatContainerRef.current;
    if (!el) return;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 100);
  }, []);

  const handleFormSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    if (sessionId) {
      addMessage(sessionId, {
        id: uuidv4(),
        role: "user",
        content: input,
        timestamp: new Date(),
      });
    }

    // Check for report request
    if (/generate\s+report|create\s+report|report\s+banao/i.test(input)) {
      handleSubmit(e);
      return;
    }

    let syntheticInput = input;
    if (moodContext) {
      syntheticInput = `[MOOD_CONTEXT: User selected "${moodContext}" at session start]\n\n${input}`;
      setMoodContext(null); // only send once
    }

    // Call append directly instead of handleSubmit so we can send the synthetic context
    append({
      role: "user",
      content: syntheticInput,
    });
    
    setInput("");
  }, [input, isLoading, sessionId, addMessage, append, moodContext, setInput, handleSubmit]);

  const requestReport = () => {
    setMessages(prev => [
      ...prev,
      { id: uuidv4(), role: "user", content: "Please generate my session report." }
    ]);
    // Trigger submit programmatically
    const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
    handleSubmit(fakeEvent);
  };

  // Format message content (remove CRISIS_FLAG, report markers)
  const formatContent = (content: string) => {
    return content
      .replace("[CRISIS_FLAG]", "")
      .replace(/---REPORT_START---[\s\S]*?---REPORT_END---/, "✨ Your session report has been generated.")
      .trim();
  };

  return (
    <div className="flex flex-col h-screen max-h-screen overflow-hidden">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass border-b border-white/5 px-4 py-3 flex items-center justify-between z-20 flex-shrink-0"
        style={{ borderRadius: 0 }}
      >
        <div className="flex items-center gap-3">
          <Link href="/" className="text-white/40 hover:text-white/70 transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400/60 to-pink-400/60 flex items-center justify-center animate-breathe">
            <Sparkles size={13} className="text-white/90" />
          </div>
          <div>
            <p className="text-white/90 text-sm font-semibold font-display tracking-wide">Paranoid Home</p>
            <p className="text-white/35 text-xs flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-mint-400 inline-block animate-pulse-soft" />
              {isLoading ? "Listening..." : "Your companion is here"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {privacyMode && (
            <span className="glass neon-border-mint px-2 py-1 rounded-full text-xs text-mint-400 flex items-center gap-1">
              <Lock size={10} /> On-Device
            </span>
          )}
          <Link href="/dashboard">
            <button className="glass p-2 rounded-xl text-white/50 hover:text-white/80 transition-colors neon-border-purple">
              <Star size={15} />
            </button>
          </Link>
          <button
            onClick={requestReport}
            className="glass p-2 rounded-xl text-white/50 hover:text-white/80 transition-colors neon-border-blue"
            title="Generate Report"
          >
            <FileText size={15} />
          </button>
        </div>
      </motion.header>

      {/* Wellness Bar */}
      <WellnessBar wearable={wearableData} />

      {/* Messages */}
      <div
        ref={chatContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-4 relative"
        style={{ scrollbarWidth: "thin" }}
      >
        <AnimatePresence>
          {!hasSelectedMood && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#060814]/80 backdrop-blur-sm"
            >
              <EmotionCheckIn 
                onSelect={(score, label) => {
                  setHasSelectedMood(true);
                  useAppStore.getState().setSessionMood(sessionId!, score);
                  setMoodContext(label);
                  setMessages([{ id: "welcome", role: "assistant", content: WELCOME_MESSAGE }]);
                }} 
              />
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence initial={false}>
          {messages.map((msg, i) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} gap-3`}
            >
              {msg.role === "assistant" && (
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500/50 to-blue-500/50 flex items-center justify-center flex-shrink-0 mt-1 animate-breathe">
                  <Sparkles size={12} className="text-white/80" />
                </div>
              )}
              <div className={msg.role === "assistant" ? "bubble-ai" : "bubble-user"}>
                <p className="text-white/85 text-sm leading-relaxed whitespace-pre-wrap">
                  {formatContent(msg.content).split(/(\\s+)/).map((word, wIdx) => {
                     if (!word.trim()) return <span key={wIdx}>{word}</span>;
                     return (
                       <motion.span
                         key={wIdx}
                         initial={{ opacity: 0 }}
                         animate={{ opacity: 1 }}
                         transition={{ duration: 0.3 }}
                       >
                         {word}
                       </motion.span>
                     );
                  })}
                </p>
                <p className="text-white/25 text-xs mt-2">
                  {format(new Date(), "h:mm a")}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start gap-3"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500/50 to-blue-500/50 flex items-center justify-center flex-shrink-0 animate-breathe">
              <Sparkles size={12} className="text-white/80" />
            </div>
            <div className="bubble-ai">
              <div className="flex gap-1.5 items-center py-2 px-1">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="typing-waveform w-1 rounded-full bg-purple-400/60"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Scroll to bottom btn */}
      <AnimatePresence>
        {showScrollBtn && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })}
            className="absolute bottom-28 right-4 glass p-2 rounded-full neon-border-purple"
          >
            <ChevronDown size={16} className="text-white/60" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Generate Report CTA */}
      <div className="px-4 py-2 flex gap-2 flex-shrink-0">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          onClick={requestReport}
          disabled={messages.length < 3 || isLoading}
          className="flex-1 glass neon-border-purple py-2.5 rounded-2xl text-sm font-medium text-white/70 hover:text-white/90 transition-all flex items-center justify-center gap-2 disabled:opacity-30"
        >
          <Sparkles size={14} className="text-purple-400" />
          Generate Full Session Report ✨
        </motion.button>
      </div>

      {/* Input */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="px-4 pb-6 pt-2 flex-shrink-0"
      >
        <form onSubmit={handleFormSubmit} className="flex gap-3 items-end">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={handleInputChange}
              placeholder="Share what's on your mind..."
              rows={1}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleFormSubmit(e as unknown as React.FormEvent);
                }
              }}
              className="input-cosmos resize-none min-h-[48px] max-h-32 pr-12"
              style={{ lineHeight: "1.5" }}
            />
          </div>
          
          <VoiceInput onTranscript={(text) => setInput(prev => (prev ? prev + " " + text : text))} />

          <motion.button
            type="submit"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.93 }}
            disabled={!input.trim() || isLoading}
            className="w-12 h-12 rounded-2xl btn-primary flex items-center justify-center flex-shrink-0 disabled:opacity-40"
          >
            <Send size={16} />
          </motion.button>
        </form>
        <p className="text-center text-white/20 text-xs mt-2 font-mono">
          🔒 Private · Not medical advice · {privacyMode ? "On-Device Mode" : "DPDP 2023 compliant"}
        </p>
      </motion.div>

      {/* Crisis Widget */}
      <AnimatePresence>
        {showCrisisWidget && <CrisisWidget onClose={() => setCrisisWidget(false)} />}
      </AnimatePresence>

      {/* Report Modal */}
      <AnimatePresence>
        {showReport && reportData && (
          <ReportModal
            report={reportData}
            onClose={() => setShowReport(false)}
            onStarEarned={(habit) => addHabitStar(habit)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

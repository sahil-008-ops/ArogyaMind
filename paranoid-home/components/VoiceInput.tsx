"use client";

import { useEffect, useState, useRef } from "react";
import { Mic, MicOff, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  isListeningProps?: boolean;
}

export default function VoiceInput({ onTranscript }: VoiceInputProps) {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const { languagePreference } = useAppStore();

  useEffect(() => {
    if (typeof window !== "undefined" && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      setIsSupported(true);
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      
      // Attempt to map language preference
      const langMap: Record<string, string> = {
        "English": "en-IN",
        "Hinglish": "en-IN", // Hinglish doesn't have a standard locale, fallback to Indian English
        "हिंदी (Hindi)": "hi-IN",
        "தமிழ் (Tamil)": "ta-IN",
        "తెలుగు (Telugu)": "te-IN"
      };
      
      recognitionRef.current.lang = langMap[languagePreference] || "en-IN";

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          }
        }
        if (finalTranscript) {
          onTranscript(finalTranscript);
          stopListening();
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        stopListening();
      };
    }
  }, [languagePreference, onTranscript]);

  const startListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.error("Microphone in use", e);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  };

  if (!isSupported) return null;

  return (
    <div className="relative flex items-center justify-center">
      <AnimatePresence>
        {isListening && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-red-500/20 text-red-400 text-xs px-3 py-1 rounded-full border border-red-500/30 flex items-center gap-2 shadow-[0_0_15px_rgba(239,68,68,0.3)]"
          >
            <div className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            Listening...
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={isListening ? stopListening : startListening}
        className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 ${
          isListening 
            ? "bg-red-500/20 text-red-400 border border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.4)]" 
            : "glass text-white/50 border border-white/10 hover:text-white/80 hover:border-white/20"
        }`}
      >
        {isListening ? <Mic className="animate-pulse" size={20} /> : <Mic size={20} />}
      </motion.button>
    </div>
  );
}

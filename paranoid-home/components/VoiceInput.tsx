"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { Mic } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "@/lib/store";

// ── Core Module 1.2 Integration ──────────────────────────────────────────────
import {
  processVoiceResult,
  resolveLocale,
  isSpeechRecognitionSupported,
  type VoiceRecognitionResult,
} from "@/core/modules/01-input-processing";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  isListeningProps?: boolean;
}

export default function VoiceInput({ onTranscript }: VoiceInputProps) {
  const [isSupported, setIsSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [confidence, setConfidence] = useState<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const startTimeRef = useRef<number>(0);
  const { languagePreference } = useAppStore();

  useEffect(() => {
    // Use Module 1.2 to check browser support
    if (!isSpeechRecognitionSupported()) return;

    setIsSupported(true);
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;

    // Use Module 1.2 locale resolver instead of inline map
    recognitionRef.current.lang = resolveLocale(languagePreference);

    recognitionRef.current.onresult = (event: any) => {
      let finalTranscript = "";
      let avgConfidence = 0;
      let finalCount = 0;

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
          avgConfidence += event.results[i][0].confidence;
          finalCount++;
        }
      }

      if (finalTranscript && finalCount > 0) {
        avgConfidence /= finalCount;

        // ── Module 1.2: Process the voice result ───────────────────
        const durationSec = (Date.now() - startTimeRef.current) / 1000;
        const voiceResult: VoiceRecognitionResult = {
          transcript: finalTranscript,
          confidence: avgConfidence,
          language: recognitionRef.current.lang,
          isFinal: true,
        };

        const processed = processVoiceResult(voiceResult, durationSec);

        // Log pipeline output for observability
        console.info(
          "[Module 1.2] Voice processed —",
          `Confidence: ${(processed.payload.confidence * 100).toFixed(0)}%`,
          `| Duration: ${processed.payload.durationSec.toFixed(1)}s`,
          `| Errors: ${processed.errors.length}`
        );

        // Show confidence indicator briefly
        setConfidence(processed.payload.confidence);
        setTimeout(() => setConfidence(null), 2000);

        // Check for low-confidence warnings
        const lowConfError = processed.errors.find(
          (e) => e.code === "VOICE_LOW_CONFIDENCE"
        );
        if (lowConfError) {
          console.warn("[Module 1.2]", lowConfError.message);
        }

        onTranscript(processed.payload.transcript);
        stopListening();
      }
    };

    recognitionRef.current.onerror = (event: any) => {
      console.error("[Module 1.2] Speech recognition error:", event.error);
      stopListening();
    };
  }, [languagePreference, onTranscript]);

  const startListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        startTimeRef.current = Date.now();
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.error("[Module 1.2] Microphone in use:", e);
      }
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, []);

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
        {/* Confidence indicator after transcription */}
        {confidence !== null && !isListening && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className={`absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs px-3 py-1 rounded-full border flex items-center gap-2 ${
              confidence > 0.7
                ? "bg-green-500/20 text-green-400 border-green-500/30"
                : confidence > 0.4
                ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/30"
                : "bg-red-500/20 text-red-400 border-red-500/30"
            }`}
          >
            ✓ {(confidence * 100).toFixed(0)}% confidence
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
        {isListening ? (
          <Mic className="animate-pulse" size={20} />
        ) : (
          <Mic size={20} />
        )}
      </motion.button>
    </div>
  );
}

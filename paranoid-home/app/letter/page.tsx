"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "../../lib/store";
import WeeklyLetter from "../../components/WeeklyLetter";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";

export default function LetterPage() {
  const { sessions, userName } = useAppStore();
  const [letterContent, setLetterContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLetter() {
      if (sessions.length === 0) {
        setLetterContent("You haven't had any sessions yet. Please have a session first.");
        setLoading(false);
        return;
      }

      // Collect some session history context
      const historyText = sessions.slice(-3).map(s => 
        `Session on ${new Date(s.startedAt).toLocaleDateString()}:\n` +
        s.messages.map(m => `[${m.role}]: ${m.content}`).join("\n")
      ).join("\n\n");

      try {
        const res = await fetch("/api/letter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userName, historyText }),
        });

        if (!res.ok) throw new Error("API error");

        const data = await res.json();
        setLetterContent(data.text);
      } catch (e) {
        console.error(e);
        toast.error("Couldn't write your letter gently. Please try again later.");
        setLetterContent("Sorry, there was an issue generating your reflection.");
      } finally {
        setLoading(false);
      }
    }

    // Only fetch once
    if (!letterContent) {
      fetchLetter();
    }
  }, [sessions, userName, letterContent]);

  return (
    <div className="min-h-screen pt-24 pb-32 px-6">
      <div className="max-w-2xl mx-auto flex items-center mb-12">
        <Link 
          href="/dashboard"
          className="flex items-center gap-2 text-white/50 hover:text-white/80 transition-colors bg-white/5 px-4 py-2 rounded-full border border-white/10"
        >
          <ArrowLeft size={16} /> Dashboard
        </Link>
      </div>

      <div className="max-w-2xl mx-auto flex justify-center mt-12">
        {loading ? (
          <div className="flex flex-col items-center justify-center space-y-4 py-20 text-white/50 animate-breathe">
            <Loader2 className="animate-spin text-neon-purple w-8 h-8" />
            <p className="font-mono tracking-wide text-sm">Reflecting on your journey...</p>
          </div>
        ) : (
          <WeeklyLetter content={letterContent || ""} userName={userName} />
        )}
      </div>
    </div>
  );
}

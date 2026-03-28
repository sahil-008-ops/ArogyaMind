"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { X, Download, Share2, Star, Shield } from "lucide-react";
import { format } from "date-fns";
import type { SessionReport } from "@/lib/counsellor";

interface Props {
  report: SessionReport;
  onClose: () => void;
  onStarEarned: (habit: string) => void;
}

function ArcOfResilience({ score = 75 }: { score?: number }) {
  const arc = score / 100;
  return (
    <div className="flex flex-col items-center justify-center py-4 mb-2">
      <p className="text-xs font-mono text-white/40 uppercase mb-6 tracking-wider">Arc of Resilience</p>
      <div className="relative w-48 h-24 overflow-hidden">
        <svg className="absolute w-full h-48 left-0 top-0" viewBox="0 0 200 200">
          <path d="M 20 100 A 80 80 0 0 1 180 100" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" strokeLinecap="round" />
          <motion.path 
            d="M 20 100 A 80 80 0 0 1 180 100" 
            fill="none" 
            stroke="url(#arc-gradient)" 
            strokeWidth="12" 
            strokeLinecap="round"
            strokeDasharray={`${Math.PI * 80}`}
            initial={{ strokeDashoffset: Math.PI * 80 }}
            animate={{ strokeDashoffset: Math.PI * 80 * (1 - arc) }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
          />
          <defs>
            <linearGradient id="arc-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#818CF8" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <p className="text-2xl font-display text-white mt-2">{score}%</p>
      <p className="text-[10px] text-white/30 font-mono mt-0.5">Emotional Capacity</p>
    </div>
  );
}

export default function ReportModal({ report, onClose, onStarEarned }: Props) {
  const reportRef = useRef<HTMLDivElement>(null);

  const handleDownload = async () => {
    try {
      // Dynamic import to avoid SSR issues
      const { jsPDF } = await import("jspdf");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      const pageW = pdf.internal.pageSize.getWidth();
      const margin = 20;
      const maxW = pageW - margin * 2;
      let y = 20;

      // Header
      pdf.setFillColor(6, 8, 20);
      pdf.rect(0, 0, pageW, 40, "F");

      pdf.setTextColor(200, 180, 255);
      pdf.setFontSize(22);
      pdf.setFont("helvetica", "bold");
      pdf.text("PARANOID HOME", pageW / 2, 18, { align: "center" });

      pdf.setTextColor(150, 130, 200);
      pdf.setFontSize(9);
      pdf.setFont("helvetica", "normal");
      pdf.text("Your Calm Digital Sanctuary · India's AI Mental Health Companion", pageW / 2, 27, { align: "center" });

      pdf.setTextColor(100, 100, 140);
      pdf.setFontSize(8);
      pdf.text("DPDP 2023 Compliant · Mental Healthcare Act 2017 · ISO 27001", pageW / 2, 35, { align: "center" });

      y = 52;

      // Meta
      pdf.setTextColor(60, 60, 90);
      pdf.setFontSize(9);
      pdf.text(`Patient ID: ${report.patientId}`, margin, y);
      pdf.text(`Date: ${report.date}`, pageW - margin, y, { align: "right" });
      y += 5;
      pdf.text(`Report Generated: ${format(new Date(), "dd/MM/yyyy, h:mm a")}`, margin, y);
      y += 3;

      pdf.setDrawColor(100, 80, 180);
      pdf.setLineWidth(0.3);
      pdf.line(margin, y + 2, pageW - margin, y + 2);
      y += 10;

      const section = (title: string) => {
        pdf.setFillColor(20, 15, 45);
        pdf.roundedRect(margin - 2, y - 5, maxW + 4, 10, 2, 2, "F");
        pdf.setTextColor(180, 160, 255);
        pdf.setFontSize(10);
        pdf.setFont("helvetica", "bold");
        pdf.text(title, margin + 2, y + 1);
        y += 10;
        pdf.setTextColor(50, 50, 70);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(9);
      };

      const wrapText = (text: string, lineH = 5.5) => {
        const lines = pdf.splitTextToSize(text, maxW);
        lines.forEach((line: string) => {
          if (y > 270) { pdf.addPage(); y = 20; }
          pdf.text(line, margin, y);
          y += lineH;
        });
        y += 3;
      };

      // Session Summary
      section("SESSION SUMMARY");
      pdf.setTextColor(60, 60, 80);
      wrapText(report.sessionSummary);

      // Key Discussion Points
      section("KEY DISCUSSION POINTS");
      report.keyPoints.forEach(pt => {
        if (y > 270) { pdf.addPage(); y = 20; }
        pdf.setTextColor(100, 80, 180);
        pdf.text("•", margin, y);
        pdf.setTextColor(60, 60, 80);
        const wrapped = pdf.splitTextToSize(pt, maxW - 6);
        wrapped.forEach((line: string, li: number) => {
          pdf.text(line, margin + 5, y + li * 5.5);
        });
        y += wrapped.length * 5.5 + 2;
      });
      y += 3;

      // Progress Indicators
      section("PROGRESS INDICATORS");
      pdf.setTextColor(60, 60, 80);
      wrapText(report.progressIndicators);

      // Recommendations
      section("RECOMMENDATIONS / PRESCRIPTION");
      report.recommendations.forEach((rec, ri) => {
        if (y > 270) { pdf.addPage(); y = 20; }
        const isDisclaimer = rec.toLowerCase().includes("consult a healthcare");
        pdf.setTextColor(isDisclaimer ? 200 : 100, isDisclaimer ? 60 : 80, isDisclaimer ? 60 : 180);
        pdf.text(isDisclaimer ? "⚕" : "•", margin, y);
        pdf.setTextColor(isDisclaimer ? 160 : 60, isDisclaimer ? 40 : 60, isDisclaimer ? 40 : 80);
        const wrapped = pdf.splitTextToSize(rec, maxW - 6);
        wrapped.forEach((line: string, li: number) => {
          pdf.text(line, margin + 5, y + li * 5.5);
        });
        y += wrapped.length * 5.5 + 2;
      });

      // Cultural Prescription
      if (report.culturalPrescription) {
        if (y > 250) { pdf.addPage(); y = 20; }
        section("CULTURAL RESET");
        pdf.setTextColor(200, 150, 20); // Gold color
        pdf.text("✧", margin, y);
        pdf.setTextColor(60, 60, 80);
        const wrapped = pdf.splitTextToSize(report.culturalPrescription, maxW - 6);
        wrapped.forEach((line: string, li: number) => {
          pdf.text(line, margin + 5, y + li * 5.5);
        });
        y += wrapped.length * 5.5 + 2;
      }

      // Footer
      y = pdf.internal.pageSize.getHeight() - 15;
      pdf.setDrawColor(100, 80, 180);
      pdf.setLineWidth(0.2);
      pdf.line(margin, y, pageW - margin, y);
      y += 5;
      pdf.setTextColor(120, 100, 160);
      pdf.setFontSize(7.5);
      pdf.text(
        "This report is generated by an AI counselling companion and is NOT a medical diagnosis or prescription.",
        pageW / 2, y, { align: "center" }
      );
      pdf.text(
        "Please consult a licensed mental health professional for clinical assessment and treatment.",
        pageW / 2, y + 4, { align: "center" }
      );

      pdf.save(`paranoid-home-session-${report.date.replace(/\//g, "-")}.pdf`);
    } catch (err) {
      console.error("PDF generation error:", err);
      alert("PDF download is available when running the full app. Install jspdf via npm.");
    }
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(
      `*PARANOID HOME — Session Report*\n📅 ${report.date}\n\n` +
      `*Summary:* ${report.sessionSummary}\n\n` +
      `*Recommendations:*\n${report.recommendations.slice(0, 3).map(r => `• ${r}`).join("\n")}\n\n` +
      `_Generated by Paranoid Home — Your Calm Digital Sanctuary_`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4 py-6"
      style={{ background: "rgba(6,8,20,0.85)", backdropFilter: "blur(8px)" }}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="w-full max-w-lg max-h-[90vh] glass-strong neon-border-purple overflow-y-auto"
        style={{ borderRadius: "1.5rem" }}
      >
        {/* Modal Header */}
        <div className="sticky top-0 glass border-b border-white/5 px-6 py-4 flex items-center justify-between" style={{ borderRadius: "1.5rem 1.5rem 0 0" }}>
          <div>
            <h2 className="font-display text-lg text-white/90 tracking-wide">Session Report</h2>
            <p className="text-white/40 text-xs mt-0.5">Patient: {report.patientId} · {report.date}</p>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white/80 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Report Content */}
        <div ref={reportRef} className="px-6 py-6 space-y-6">
          {/* Header */}
          <div className="text-center pb-4 border-b border-white/10">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-3 animate-breathe"
              style={{ background: "radial-gradient(circle, rgba(167,139,250,0.4), rgba(96,165,250,0.2))" }}>
              <Shield size={20} className="text-white/80" />
            </div>
            <h3 className="font-display text-2xl text-gradient-cosmos mb-1">PARANOID HOME</h3>
            <p className="text-white/35 text-xs font-mono tracking-wider">COUNSELLING SESSION REPORT</p>
          </div>

          {/* Session Summary & Arc */}
          <div>
            <ArcOfResilience />
            <h4 className="text-xs font-mono tracking-wider-2 text-purple-400 uppercase mb-3 mt-4">Session Summary</h4>
            <p className="text-white/75 text-sm leading-relaxed glass px-4 py-3 neon-border-purple">
              {report.sessionSummary}
            </p>
          </div>

          {/* Key Discussion Points */}
          <div>
            <h4 className="text-xs font-mono tracking-wider-2 text-blue-400 uppercase mb-3">Key Discussion Points</h4>
            <ul className="space-y-2">
              {report.keyPoints.map((pt, i) => (
                <li key={i} className="flex gap-3 text-sm text-white/70">
                  <span className="text-blue-400 mt-0.5 flex-shrink-0">◆</span>
                  <span className="leading-relaxed">{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Progress Indicators */}
          <div>
            <h4 className="text-xs font-mono tracking-wider-2 text-mint-400 uppercase mb-3">Progress Indicators</h4>
            <p className="text-white/75 text-sm leading-relaxed glass px-4 py-3 neon-border-mint">
              {report.progressIndicators}
            </p>
          </div>

          {/* Recommendations */}
          <div>
            <h4 className="text-xs font-mono tracking-wider-2 text-pink-400 uppercase mb-3">Recommendations / Prescription</h4>
            <ul className="space-y-2">
              {report.recommendations.map((rec, i) => {
                const isDisclaimer = rec.toLowerCase().includes("consult a healthcare");
                return (
                  <li key={i} className={`flex gap-3 text-sm p-3 rounded-xl ${
                    isDisclaimer
                      ? "bg-orange-500/10 border border-orange-500/30 text-orange-300"
                      : "text-white/70"
                  }`}>
                    <span className={`mt-0.5 flex-shrink-0 ${isDisclaimer ? "text-orange-400" : "text-pink-400"}`}>
                      {isDisclaimer ? "⚕" : "•"}
                    </span>
                    <span className="leading-relaxed">{rec}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Cultural Reset */}
          {report.culturalPrescription && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="mt-6 border border-yellow-500/30 bg-yellow-500/5 p-4 rounded-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 text-6xl">🪔</div>
              <h4 className="text-xs font-mono tracking-wider-2 text-yellow-500 uppercase mb-2 flex items-center gap-2 relative z-10">
                <span className="text-base">🪔</span> Cultural Reset
              </h4>
              <p className="text-yellow-100/80 text-sm leading-relaxed relative z-10 italic">
                "{report.culturalPrescription}"
              </p>
            </motion.div>
          )}

          {/* Earn a star */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              const habit = report.recommendations[0] ?? "Completed a session";
              onStarEarned(habit);
            }}
            className="w-full glass neon-border-mint py-3 rounded-2xl text-sm text-mint-400 flex items-center justify-center gap-2"
          >
            <Star size={14} className="fill-current" />
            Earn a Calm Star for this session ✨
          </motion.button>

          {/* Disclaimer */}
          <p className="text-white/25 text-xs text-center leading-relaxed border-t border-white/5 pt-4">
            This AI-generated report is not a medical diagnosis or prescription. 
            Please consult a licensed mental health professional for clinical care.
          </p>
        </div>

        {/* Actions */}
        <div className="sticky bottom-0 glass border-t border-white/5 px-6 py-4 flex gap-3" style={{ borderRadius: "0 0 1.5rem 1.5rem" }}>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleDownload}
            className="flex-1 btn-primary text-sm py-3 flex items-center justify-center gap-2"
          >
            <Download size={15} />
            Download PDF
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={handleWhatsApp}
            className="flex-1 glass neon-border-mint py-3 rounded-2xl text-sm text-white/70 hover:text-white/90 transition-all flex items-center justify-center gap-2"
          >
            <Share2 size={15} />
            WhatsApp
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

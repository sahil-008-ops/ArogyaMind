"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { useAppStore } from "../lib/store";
import { useEffect, useState } from "react";
import BottomNav from "./BottomNav";

export default function AppWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const { textSize, reducedMotion, lowEyeStrain } = useAppStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen relative flex flex-col pb-[env(safe-area-inset-bottom)] pb-20 md:pb-0">
        <Toaster position="top-center" />
        {children}
      </div>
    );
  }

  const fontClass =
    textSize === "xlarge" ? "text-xl" : textSize === "large" ? "text-lg" : "text-base";
  const contrastClass = lowEyeStrain ? "contrast-125 brightness-90" : "";
  const motionClass = reducedMotion ? "reduce-motion" : "";

  return (
    <div
      className={`min-h-[100dvh] relative flex flex-col transition-all duration-300 ${fontClass} ${contrastClass} ${motionClass}`}
      style={{
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(10px)',
            color: '#fff',
          }
        }}
      />
      <div className="flex-1 pb-20 md:pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: reducedMotion ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -10 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="h-full flex flex-col"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Show bottom nav on mobile unless we are in onboarding */}
      {!pathname.includes("/onboarding") && <BottomNav />}
    </div>
  );
}

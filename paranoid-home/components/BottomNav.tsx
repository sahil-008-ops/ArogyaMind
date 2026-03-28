"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

export default function BottomNav() {
  const pathname = usePathname();

  const handleTap = () => {
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(10);
    }
  };

  const navItems = [
    { label: "Home", href: "/", icon: "🌌" },
    { label: "Chat", href: "/chat", icon: "💬" },
    { label: "Dash", href: "/dashboard", icon: "✨" },
    { label: "Settings", href: "/settings", icon: "⚙️" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden">
      <div className="glass-strong mx-auto flex items-center justify-around rounded-full p-2 w-[90%] max-w-sm backdrop-blur-xl border border-white/10">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={handleTap}
              className="relative flex flex-col items-center justify-center p-2 w-14 shrink-0 transition-all duration-300"
            >
              <motion.span
                whileTap={{ scale: 0.8 }}
                className={`text-xl ${isActive ? "text-neon-purple shadow-[0_0_10px_magenta]" : "text-white/60"}`}
              >
                {item.icon}
              </motion.span>
              <span
                className={`text-[10px] mt-1 font-mono tracking-wide ${
                  isActive ? "text-white font-medium" : "text-white/50"
                }`}
              >
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="nav-underline"
                  className="absolute bottom-[2px] w-6 h-[2px] bg-neon-purple rounded-full shadow-[0_0_8px_#c084fc]"
                />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

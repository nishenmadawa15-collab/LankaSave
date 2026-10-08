"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "@/lib/theme";
import { useDictionary } from "@/lib/i18n/useDictionary";

export default function ThemeToggle({ className = "", withLabel = false }: { className?: string; withLabel?: boolean }) {
  const [theme, setTheme] = useTheme();
  const dict = useDictionary();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={dict.header.themeToggleLabel}
      aria-pressed={isDark}
      title={isDark ? dict.header.themeLight : dict.header.themeDark}
      className={`inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-full border border-border-soft px-2.5 text-xs font-semibold text-ink-muted transition-colors hover:border-primary/40 hover:text-ink ${className}`}
    >
      <span className="relative block h-4 w-4 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.svg
            key={theme}
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="absolute inset-0 h-4 w-4"
            initial={{ y: 10, opacity: 0, rotate: -60 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            exit={{ y: -10, opacity: 0, rotate: 60 }}
            transition={{ duration: 0.25 }}
          >
            {isDark ? (
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" fill="currentColor" />
            ) : (
              <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="4" fill="currentColor" />
                <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
              </g>
            )}
          </motion.svg>
        </AnimatePresence>
      </span>
      {withLabel && <span>{isDark ? dict.header.themeDark : dict.header.themeLight}</span>}
    </button>
  );
}

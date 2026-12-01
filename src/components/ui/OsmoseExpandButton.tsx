"use client";

import { motion } from "framer-motion";

/** Bouton sombre avec traits blancs et flèche (style Osmose) pour déplier les détails d'une rubrique. */
export function OsmoseExpandButton({
  expanded,
  onClick,
  label = "Afficher les détails",
}: {
  expanded: boolean;
  onClick: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={expanded}
      aria-label={label}
      title={label}
      className="inline-flex items-center gap-1.5 rounded-lg bg-dark-card px-2 py-1.5 text-white transition-opacity hover:opacity-90 active:scale-95 shrink-0"
    >
      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
        <line x1="8" y1="6" x2="21" y2="6" />
        <line x1="8" y1="12" x2="21" y2="12" />
        <line x1="8" y1="18" x2="21" y2="18" />
        <circle cx="4" cy="6" r="1" fill="currentColor" />
        <circle cx="4" cy="12" r="1" fill="currentColor" />
        <circle cx="4" cy="18" r="1" fill="currentColor" />
      </svg>
      <motion.svg
        animate={{ rotate: expanded ? 180 : 0 }}
        transition={{ duration: 0.18, ease: "easeOut" }}
        className="w-3 h-3"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        aria-hidden="true"
      >
        <polyline points="6 9 12 15 18 9" />
      </motion.svg>
    </button>
  );
}

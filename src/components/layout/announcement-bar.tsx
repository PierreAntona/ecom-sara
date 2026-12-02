"use client";

import { useSyncExternalStore } from "react";

const EVENT = "announcement-dismissed";
// Repli en mémoire si le stockage est indisponible (navigation privée…)
const memory = new Set<string>();

const subscribe = (onChange: () => void) => {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
};

const isDismissed = (key: string) => {
  try {
    return memory.has(key) || localStorage.getItem(key) === "1";
  } catch {
    return memory.has(key);
  }
};

/**
 * Bandeau d'annonce fermable. La fermeture est mémorisée dans le navigateur
 * pour ce message précis : un nouveau message réapparaît automatiquement.
 */
export function AnnouncementBar({ message }: { message: string }) {
  const key = `announcement-dismissed:${message}`;
  // Côté serveur : toujours affiché ; côté client : selon le choix du visiteur
  const dismissed = useSyncExternalStore(subscribe, () => isDismissed(key), () => false);

  if (dismissed) return null;

  const dismiss = () => {
    memory.add(key);
    try {
      localStorage.setItem(key, "1");
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  };

  return (
    <div className="bg-secondary relative flex items-center justify-center px-10 py-1.5 text-center text-xs sm:text-sm">
      <p>{message}</p>
      <button type="button" onClick={dismiss} className="absolute right-2 grid size-8 place-items-center rounded-full hover:bg-black/5">
        <span className="sr-only">Fermer le message</span>
        <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
}

import type { NextConfig } from "next";

/**
 * Contenu dans content/ (édité via Keystatic) : pages générées au build (SSG),
 * pas besoin de Cache Components. Routes dynamiques : /api/* et /keystatic.
 */

/**
 * Redirections 301 (anciennes adresses → nouvelles pages), utiles si la
 * boutique remplace un site existant. Ex. :
 * { source: "/boutique", destination: "/products", permanent: true }
 */
async function redirects() {
  return [];
}

/** En-têtes de sécurité appliqués à toutes les pages. */
async function headers() {
  return [
    {
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
      ],
    },
  ];
}

const nextConfig: NextConfig = {
  redirects,
  headers,
  // Plusieurs layouts racine (boutique + admin) → 404 globale dédiée
  experimental: { globalNotFound: true },
  // En développement, l'admin Keystatic en mode GitHub redirige localhost vers
  // 127.0.0.1 (adresse de retour de la GitHub App) : sans cette autorisation,
  // Next bloque ses scripts et la page reste blanche.
  allowedDevOrigins: ["127.0.0.1"],
  // Ces routes lisent content/ à l'exécution (prix au paiement, réglages pour
  // les emails, modèles, tissus et fils d'une pièce personnalisée) : on
  // embarque explicitement ces fichiers dans leurs fonctions.
  outputFileTracingIncludes: {
    "/api/checkout": ["./content/**/*"],
    "/api/custom-checkout": ["./content/**/*"],
    "/api/webhooks/stripe": ["./content/**/*"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

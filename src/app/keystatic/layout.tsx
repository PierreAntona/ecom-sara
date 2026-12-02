import type { Metadata } from "next";

export const metadata: Metadata = { title: "Administration", robots: { index: false, follow: false } };

/** Layout racine de l'admin Keystatic (sans le habillage de la boutique). */
export default function KeystaticLayout({ children }: LayoutProps<"/keystatic">) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}

"use client";

import Image from "next/image";
import { useState } from "react";
import type { ImageRef } from "@/lib/types";

/** Galerie produit : grande image + vignettes (boutons avec aria-pressed). */
export function ProductGallery({ images }: { images: ImageRef[] }) {
  const [index, setIndex] = useState(0);
  const current = images[index];
  if (!current) return null;

  return (
    <div className="space-y-3">
      {/* Ratio des photos produits (theme.css → --aspect-product), image affichée en entier */}
      <div className="rounded-card bg-surface relative aspect-product overflow-hidden">
        <Image
          key={index}
          src={current.src}
          alt={current.alt}
          fill
          priority={index === 0}
          sizes="(min-width: 768px) 50vw, 100vw"
          className="object-contain"
        />
      </div>
      {images.length > 1 && (
        <ul role="list" aria-label="Choisir une image" className="flex gap-3">
          {images.map((img, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-pressed={i === index}
                className={`relative block size-20 overflow-hidden rounded-lg border-2 transition-colors ${
                  i === index ? "border-accent" : "border-transparent hover:border-control-border"
                }`}
              >
                <span className="sr-only">
                  Image {i + 1} sur {images.length} : {img.alt}
                </span>
                <Image src={img.src} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

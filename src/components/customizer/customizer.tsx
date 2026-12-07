"use client";

import Image from "next/image";
import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { formatPrice } from "@/lib/commerce/money";
import { COMMENT_MAX, findPreview } from "@/lib/customization";
import type { CustomFormat, CustomPreview, Fabric } from "@/lib/types";
import { Button } from "../ui/button";

type Props = {
  formats: CustomFormat[];
  fabrics: Fabric[];
  previews: CustomPreview[];
  /** Mention « non contractuel », toujours affichée sous l'aperçu. */
  note: string;
  /** Texte au-dessus du formulaire de demande. */
  requestIntro?: string;
  /** Niveau des titres d'étapes (un cran sous le titre de la section). */
  heading: "h2" | "h3";
};

type Status = { state: "idle" | "sending" | "sent" } | { state: "error"; message: string };

/**
 * Parcours de personnalisation : I. format → II. tissu → III. aperçu → IV. demande.
 * Choix par boutons radio natifs (fieldset/legend). L'aperçu est une photo ou une
 * image IA validée (contenu « Aperçus ») ; sinon le format et le tissu côte à côte.
 * Grand écran : l'aperçu reste visible à droite pendant les choix.
 */
export function Customizer({ formats, fabrics, previews, note, requestIntro, heading }: Props) {
  const [formatSlug, setFormatSlug] = useState<string>();
  const [fabricSlug, setFabricSlug] = useState<string>();
  const format = formats.find((f) => f.slug === formatSlug);
  const fabric = fabrics.find((t) => t.slug === fabricSlug);
  const preview = format && fabric ? findPreview(previews, format.slug, fabric.slug) : undefined;

  return (
    <div className="grid gap-12 md:gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-x-14 xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] xl:gap-x-20">
      <fieldset className="min-w-0 lg:col-start-1">
        <StepLegend n="I">Le format</StepLegend>
        <p className="text-muted mt-2 mb-6">Ce que tu aimerais que je couse.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {formats.map((f) => (
            <label
              key={f.slug}
              className="arch group border-heading/30 bg-surface has-checked:border-accent has-checked:bg-highlight/35 has-focus-visible:outline-accent relative flex cursor-pointer flex-col border p-2 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-3 sm:p-3"
            >
              <input type="radio" name="format" value={f.slug} checked={formatSlug === f.slug} onChange={() => setFormatSlug(f.slug)} className="sr-only" />
              <span className="relative block aspect-[4/5] overflow-hidden">
                <Image src={f.image.src} alt="" fill sizes="(min-width: 1280px) 16vw, (min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw" className="object-cover" />
                <span aria-hidden className="bg-background text-heading absolute top-2 left-2 hidden px-2 py-0.5 font-serif text-sm italic group-has-checked:block">
                  choisi
                </span>
              </span>
              <span className="text-heading mt-3 px-1 font-serif text-lg leading-tight sm:text-xl">{f.title}</span>
              {f.dimensions && <span className="text-muted mt-1 px-1 text-sm leading-snug">{f.dimensions}</span>}
              {f.priceFrom != null && <span className="mt-1 px-1 text-sm">à partir de {formatPrice(f.priceFrom)}</span>}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="min-w-0 lg:col-start-1">
        <StepLegend n="II">Le tissu</StepLegend>
        <p className="text-muted mt-2 mb-6">{"Les tissus en stock à l'atelier, en quantité parfois limitée."}</p>
        <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
          {fabrics.map((t) => (
            <label key={t.slug} className="group has-focus-visible:outline-accent relative flex cursor-pointer flex-col items-center gap-3 p-1 text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-3">
              <input type="radio" name="fabric" value={t.slug} checked={fabricSlug === t.slug} onChange={() => setFabricSlug(t.slug)} className="sr-only" />
              <span className="ring-heading/30 group-has-checked:ring-accent group-has-checked:ring-offset-background relative block aspect-square w-full max-w-28 overflow-hidden rounded-full ring-1 transition-shadow group-has-checked:ring-2 group-has-checked:ring-offset-4">
                <Image src={t.image.src} alt="" fill sizes="(min-width: 640px) 112px, 30vw" className="object-cover" />
              </span>
              <span className="font-serif text-base leading-tight group-has-checked:text-heading group-has-checked:italic sm:text-lg">{t.title}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <PreviewPanel format={format} fabric={fabric} preview={preview} note={note} heading={heading} />

      <RequestForm format={format} fabric={fabric} intro={requestIntro} heading={heading} />
    </div>
  );
}

function StepLegend({ n, children }: { n: string; children: ReactNode }) {
  return (
    <legend className="text-heading font-serif text-2xl italic sm:text-3xl">
      <span className="text-accent mr-2 not-italic">{n}.</span>
      {children}
    </legend>
  );
}

function StepHeading({ as: Tag, id, n, children }: { as: "h2" | "h3"; id: string; n: string; children: ReactNode }) {
  return (
    <Tag id={id} className="text-2xl sm:text-3xl">
      <span className="text-accent mr-2 not-italic">{n}.</span>
      {children}
    </Tag>
  );
}

// ─── III. Aperçu ─────────────────────────────────────────────

function PreviewPanel({ format, fabric, preview, note, heading }: { format?: CustomFormat; fabric?: Fabric; preview?: CustomPreview; note: string; heading: "h2" | "h3" }) {
  const titleId = useId();
  const caption =
    format && fabric
      ? preview
        ? `${format.title}, tissu ${fabric.title} : ${preview.source === "ai" ? "aperçu imaginé par IA" : "photo d'une pièce déjà cousue"}.`
        : `${format.title}, tissu ${fabric.title} : pas encore d'aperçu pour cette association, voici le format et le tissu côte à côte.`
      : format
        ? `${format.title}. Choisis maintenant un tissu.`
        : fabric
          ? `Tissu ${fabric.title}. Choisis maintenant un format.`
          : "Choisis un format et un tissu : l'aperçu s'affiche ici.";

  return (
    <section aria-labelledby={titleId} className="min-w-0 lg:col-start-2 lg:row-span-3 lg:row-start-1">
      <div className="lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]">
        <StepHeading as={heading} id={titleId} n="III">
          {"L'aperçu"}
        </StepHeading>
        <div className="arch border-heading/45 bg-surface mt-6 border p-2 sm:p-3">
          {format && fabric && preview ? (
            <div className="relative aspect-[4/5]">
              <Image src={preview.image.src} alt={preview.image.alt} fill sizes="(min-width: 1280px) 28rem, (min-width: 1024px) 24rem, 92vw" className="object-cover" />
              <span className="bg-background/95 text-heading absolute bottom-2 left-2 px-2 py-0.5 font-serif text-sm italic">
                {preview.source === "ai" ? "aperçu IA" : "photo de l'atelier"}
              </span>
            </div>
          ) : format || fabric ? (
            <div className="grid grid-cols-2 items-center gap-2 sm:gap-3">
              <Tile label="le format" image={format?.image} shape="portrait" />
              <Tile label="le tissu" image={fabric?.image} shape="round" />
            </div>
          ) : (
            <div className="bg-background/60 text-muted grid aspect-[4/5] place-items-center p-8 text-center font-serif text-xl italic">
              Ton association apparaîtra ici.
            </div>
          )}
        </div>
        <p aria-live="polite" className="mt-4 font-serif text-lg leading-snug italic">
          {caption}
        </p>
        <p className="text-muted mt-3 text-sm leading-relaxed">{note}</p>
      </div>
    </section>
  );
}

function Tile({ label, image, shape }: { label: string; image?: { src: string; alt: string }; shape: "portrait" | "round" }) {
  const frame = shape === "round" ? "aspect-square rounded-full" : "aspect-[4/5]";
  return (
    <figure className="flex flex-col items-center gap-2">
      <div className={`bg-background/60 relative w-full overflow-hidden ${frame}`}>
        {image && <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 13rem, 45vw" className="object-cover" />}
      </div>
      <figcaption className="text-muted font-serif text-sm italic">{image ? label : `${label} : à choisir`}</figcaption>
    </figure>
  );
}

// ─── IV. Demande ─────────────────────────────────────────────

const field = "border-control-border bg-surface mt-1 block min-h-11 w-full border px-3 py-2 text-base";

function RequestForm({ format, fabric, intro, heading }: { format?: CustomFormat; fabric?: Fabric; intro?: string; heading: "h2" | "h3" }) {
  const titleId = useId();
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const doneRef = useRef<HTMLDivElement>(null);

  // Après l'envoi, le focus va sur le message de confirmation (le formulaire disparaît)
  useEffect(() => {
    if (status.state === "sent") doneRef.current?.focus();
  }, [status.state]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!format || !fabric) {
      setStatus({ state: "error", message: "Choisis d'abord un format et un tissu, plus haut." });
      return;
    }
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setStatus({ state: "sending" });
    try {
      const res = await fetch("/api/custom-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, format: format.slug, fabric: fabric.slug }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      setStatus(res.ok ? { state: "sent" } : { state: "error", message: json.error ?? "L'envoi n'a pas abouti, réessaie dans un instant." });
    } catch {
      setStatus({ state: "error", message: "Connexion impossible : vérifie ta connexion internet puis réessaie." });
    }
  }

  return (
    <section aria-labelledby={titleId} className="min-w-0 lg:col-start-1">
      <StepHeading as={heading} id={titleId} n="IV">
        Ta demande
      </StepHeading>
      {status.state === "sent" ? (
        <div ref={doneRef} tabIndex={-1} role="status" className="arch border-heading/45 bg-surface mt-6 border p-6 sm:p-8">
          <p className="text-heading font-serif text-2xl italic">Merci, ta demande est bien partie !</p>
          <p className="text-muted mt-3">Je la regarde avec attention et je te réponds très vite par email (pense à jeter un œil aux indésirables).</p>
          <Button variant="link" className="mt-4" onClick={() => setStatus({ state: "idle" })}>
            Faire une autre demande
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-6 max-w-2xl space-y-5">
          {intro && <p className="text-muted">{intro}</p>}
          <p className="bg-highlight/35 px-4 py-3 font-serif text-lg italic">
            {format && fabric ? `${format.title}, tissu ${fabric.title}` : format ? `${format.title}, tissu à choisir` : fabric ? `Tissu ${fabric.title}, format à choisir` : "Format et tissu à choisir plus haut"}
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium">Prénom</span>
              <input name="name" required maxLength={80} autoComplete="given-name" className={field} />
            </label>
            <label className="block">
              <span className="text-sm font-medium">Email</span>
              <input name="email" type="email" required maxLength={254} autoComplete="email" className={field} />
            </label>
          </div>
          <label className="block">
            <span className="text-sm font-medium">Ton message (optionnel)</span>
            <textarea name="comment" rows={5} maxLength={COMMENT_MAX} className={`${field} resize-y`} />
          </label>
          {/* Champ piège pour les robots : invisible et hors du parcours clavier */}
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Ne pas remplir
              <input name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <p className="text-muted text-sm">Ton adresse sert uniquement à te répondre. Tu reçois une copie de ta demande.</p>
          {status.state === "error" && (
            <p role="alert" className="text-danger">
              {status.message}
            </p>
          )}
          <Button type="submit" disabled={status.state === "sending"}>
            {status.state === "sending" ? "Envoi en cours…" : "Envoyer ma demande"}
          </Button>
        </form>
      )}
    </section>
  );
}

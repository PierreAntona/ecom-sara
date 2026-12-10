"use client";

import Image from "next/image";
import { type ReactNode, useEffect, useId, useState } from "react";
import { formatPrice } from "@/lib/commerce/money";
import {
  COMMENT_MAX,
  type CustomChoice,
  customPrice,
  type Dimensions,
  fitsSize,
  fittingSize,
  formatCm,
  resolveCustomChoice,
  sizeLimits,
  validDimensions,
} from "@/lib/customization";
import { type CustomizerDraft, useCustomizerDraft } from "@/lib/customizer-draft";
import type { CustomModel, CustomSize, EmbroideryThread, Fabric } from "@/lib/types";
import { Button } from "../ui/button";
import { PiecePreview, type PreviewView } from "./piece-preview";

type Heading = "h2" | "h3";

type Props = {
  models: CustomModel[];
  fabrics: Fabric[];
  threads: EmbroideryThread[];
  /** Mention « non contractuel », toujours affichée sous l'aperçu. */
  note: string;
  /** Texte au-dessus du bouton de paiement. */
  orderNote?: string;
  /** Niveau des titres d'étapes (un cran sous le titre de la section). */
  heading: Heading;
};

/** "21,5" → 21.5 ; vide → NaN */
const num = (s: string) => (s.trim() ? Number(s.trim().replace(",", ".")) : Number.NaN);
const dimensionsOf = (d: CustomizerDraft): Dimensions => ({ height: num(d.height), width: num(d.width), thickness: num(d.thickness) });

function toChoice(d: CustomizerDraft, withEmbroidery: boolean): CustomChoice {
  return {
    model: d.model ?? "",
    size: d.size ?? "",
    dimensions: dimensionsOf(d),
    exterior: d.exterior ?? "",
    lining: d.lining ?? "",
    ruffle: d.ruffle,
    embroidery: withEmbroidery && d.embroider ? { text: d.embroideryText, thread: d.thread ?? "" } : undefined,
    comment: d.comment,
  };
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];
const field = "border-control-border bg-surface mt-1 block min-h-11 w-full border px-3 py-2 text-base";

/**
 * Parcours de personnalisation : I. modèle → II. taille et mesures → III. tissus
 * (extérieur, doublure) → IV. bordure froufrou → V. broderie → VI. mot et paiement.
 * Choix par boutons radio natifs (fieldset/legend). À côté (grand écran) ou avant
 * le paiement (mobile) : la pièce dessinée en direct (PiecePreview), le récapitulatif
 * et le prix.
 * Le prix est recalculé par le serveur au paiement (/api/custom-checkout).
 */
export function Customizer({ models, fabrics, threads, note, orderNote, heading }: Props) {
  const draft = useCustomizerDraft((s) => s.draft);
  const update = useCustomizerDraft((s) => s.update);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    void useCustomizerDraft.persist.rehydrate();
    // Retour arrière depuis Stripe (page restaurée telle quelle) : bouton de nouveau actif
    const onShow = (e: PageTransitionEvent) => e.persisted && setPending(false);
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const change = (patch: Partial<CustomizerDraft>) => {
    setError(null);
    update(patch);
  };

  const model = models.find((m) => m.slug === draft.model);
  const size = model?.sizes.find((s) => s.id === draft.size);
  const exterior = fabrics.find((t) => t.slug === draft.exterior);
  const lining = fabrics.find((t) => t.slug === draft.lining);
  const thread = threads.find((t) => t.slug === draft.thread);
  const withEmbroidery = threads.length > 0;
  const embroider = withEmbroidery && draft.embroider;
  const price = model && size ? customPrice(model, size, draft.ruffle, embroider) : undefined;
  const steps = { model: ROMAN[0], size: ROMAN[1], fabrics: ROMAN[2], ruffle: ROMAN[3], embroidery: ROMAN[4], order: ROMAN[withEmbroidery ? 5 : 4] };

  async function pay() {
    const choice = toChoice(draft, withEmbroidery);
    const resolved = resolveCustomChoice({ models, fabrics, threads }, choice);
    if (!resolved.ok) {
      setError(resolved.error);
      return;
    }
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/custom-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...choice, returnPath: window.location.pathname }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Une erreur est survenue, réessaie dans un instant.");
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error && e.message !== "Failed to fetch" ? e.message : "Connexion impossible : vérifie ta connexion internet puis réessaie.");
      setPending(false);
    }
  }

  return (
    <div className="grid gap-12 md:gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-x-14 xl:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] xl:gap-x-20">
      <div className="min-w-0 space-y-14 md:space-y-16 lg:col-start-1">
        {/* I. Modèle */}
        <fieldset className="min-w-0">
          <StepLegend as={heading} n={steps.model}>
            Le modèle
          </StepLegend>
          <p className="text-muted mt-2 mb-6">Ce que tu aimerais que je couse.</p>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
            {models.map((m) => (
              <label
                key={m.slug}
                className="arch group border-heading/30 bg-surface has-checked:border-accent has-checked:bg-highlight/35 has-focus-visible:outline-accent relative flex cursor-pointer flex-col border p-2 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-3 sm:p-3"
              >
                <input
                  type="radio"
                  name="model"
                  value={m.slug}
                  checked={draft.model === m.slug}
                  // Même taille dans le nouveau modèle si elle existe
                  onChange={() => change({ model: m.slug, size: m.sizes.some((s) => s.id === draft.size) ? draft.size : undefined })}
                  className="sr-only"
                />
                <span className="relative block aspect-[4/5] overflow-hidden">
                  <Image src={m.image.src} alt="" fill sizes="(min-width: 1280px) 16vw, (min-width: 640px) 30vw, 45vw" className="object-cover" />
                  <span aria-hidden className="bg-background text-heading absolute top-2 left-2 hidden px-2 py-0.5 font-serif text-sm italic group-has-checked:block">
                    choisi
                  </span>
                </span>
                <span className="text-heading mt-3 px-1 font-serif text-lg leading-tight sm:text-xl">{m.title}</span>
                {m.description && <span className="text-muted mt-1 px-1 text-sm leading-snug">{m.description}</span>}
                {m.sizes.length > 0 && <span className="mt-1 px-1 text-sm">à partir de {formatPrice(Math.min(...m.sizes.map((s) => s.price)))}</span>}
              </label>
            ))}
          </div>
        </fieldset>

        {/* II. Taille et mesures */}
        <fieldset className="min-w-0">
          <StepLegend as={heading} n={steps.size}>
            La taille
          </StepLegend>
          <p className="text-muted mt-2 mb-6">Chaque taille correspond à des livres d&apos;une certaine dimension : le guide t&apos;aide à choisir.</p>
          {model ? (
            <div className="grid gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-1 xl:grid-cols-3">
              {model.sizes.map((s) => (
                <label
                  key={s.id}
                  className="border-heading/30 bg-surface has-checked:border-accent has-checked:bg-highlight/35 has-focus-visible:outline-accent flex cursor-pointer flex-col gap-1 border p-4 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-3"
                >
                  <input type="radio" name="size" value={s.id} checked={draft.size === s.id} onChange={() => change({ size: s.id })} className="sr-only" />
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="text-heading font-serif text-3xl italic">{s.label}</span>
                    <span>{formatPrice(s.price)}</span>
                  </span>
                  {s.guide && <span className="leading-snug">{s.guide}</span>}
                  {sizeLimits(s) && <span className="text-muted text-sm leading-snug">{sizeLimits(s)}</span>}
                </label>
              ))}
            </div>
          ) : (
            <p className="bg-highlight/35 px-4 py-3 font-serif text-lg italic">Choisis d&apos;abord un modèle : ses tailles s&apos;afficheront ici.</p>
          )}
          <BookMeasurements draft={draft} model={model} size={size} onChange={change} />
        </fieldset>

        {/* III. Tissus */}
        <StepSection as={heading} n={steps.fabrics} title="Les tissus" intro="Les tissus en stock à l'atelier, en quantité parfois limitée.">
          <div className="space-y-10">
            <FabricChoice name="exterior" legend="L'extérieur" fabrics={fabrics} value={draft.exterior} onChange={(slug) => change({ exterior: slug })} />
            <FabricChoice name="lining" legend="La doublure (l'intérieur)" fabrics={fabrics} value={draft.lining} onChange={(slug) => change({ lining: slug })} />
          </div>
        </StepSection>

        {/* IV. Bordure froufrou */}
        <fieldset className="min-w-0">
          <StepLegend as={heading} n={steps.ruffle}>
            La bordure froufrou
          </StepLegend>
          <p className="text-muted mt-2 mb-6">Un volant froncé tout autour de la pièce.</p>
          <div className="flex flex-wrap gap-2">
            <Pill name="ruffle" checked={draft.ruffle === "none"} onChange={() => change({ ruffle: "none" })}>
              Sans bordure
            </Pill>
            <Pill name="ruffle" checked={draft.ruffle !== "none"} onChange={() => change({ ruffle: draft.ruffle === "none" ? "exterior" : draft.ruffle })}>
              Avec bordure froufrou{model?.ruffleExtra ? ` (+ ${formatPrice(model.ruffleExtra)})` : ""}
            </Pill>
          </div>
          {draft.ruffle !== "none" && (
            <fieldset className="mt-6">
              <legend className="text-heading font-serif text-xl">Dans quel tissu ?</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                <Pill name="ruffle-fabric" checked={draft.ruffle === "exterior"} onChange={() => change({ ruffle: "exterior" })}>
                  Le tissu extérieur{exterior ? ` (${exterior.title})` : ""}
                </Pill>
                <Pill name="ruffle-fabric" checked={draft.ruffle === "lining"} onChange={() => change({ ruffle: "lining" })}>
                  La doublure{lining ? ` (${lining.title})` : ""}
                </Pill>
              </div>
            </fieldset>
          )}
        </fieldset>

        {/* V. Broderie (seulement s'il y a des fils en stock) */}
        {withEmbroidery && (
          <Embroidery as={heading} n={steps.embroidery} draft={draft} model={model} threads={threads} onChange={change} />
        )}
      </div>

      <Summary
        heading={heading}
        model={model}
        size={size}
        draft={draft}
        exterior={exterior}
        lining={lining}
        thread={thread}
        withEmbroidery={withEmbroidery}
        price={price}
        note={note}
      />

      {/* VI. Mot et paiement */}
      <StepSection as={heading} n={steps.order} title="Ta commande" className="lg:col-start-1">
        <div className="max-w-2xl space-y-6">
          <label className="block">
            <span className="text-sm font-medium">Un mot pour l&apos;atelier (optionnel)</span>
            <span className="text-muted block text-sm">Une précision, une date, une dédicace…</span>
            <textarea
              rows={4}
              maxLength={COMMENT_MAX}
              value={draft.comment}
              onChange={(e) => change({ comment: e.target.value })}
              className={`${field} resize-y`}
            />
          </label>
          {orderNote && <p className="text-muted">{orderNote}</p>}
          <p className="text-heading font-serif text-2xl italic">
            Total : {price != null ? formatPrice(price) : "à compléter"}
            <span className="text-muted ml-2 font-sans text-sm not-italic">hors livraison</span>
          </p>
          <div className="space-y-2">
            <Button onClick={pay} disabled={pending} aria-busy={pending} aria-describedby={error ? "customizer-error" : undefined}>
              {pending ? "Redirection vers le paiement…" : "Passer au paiement"}
            </Button>
            {error && (
              <p id="customizer-error" role="alert" className="text-danger">
                {error}
              </p>
            )}
            <p className="text-muted text-xs">Paiement sécurisé par Stripe. La livraison se choisit à l&apos;étape suivante.</p>
          </div>
        </div>
      </StepSection>
    </div>
  );
}

// ─── Titres d'étapes ─────────────────────────────────────────

function StepTitle({ as: Tag, id, n, children }: { as: Heading; id?: string; n: string; children: ReactNode }) {
  return (
    <Tag id={id} className="text-2xl sm:text-3xl">
      <span className="text-accent mr-2 not-italic">{n}.</span>
      {children}
    </Tag>
  );
}

/** Étape faite d'un seul groupe de choix : le titre est la légende du groupe. */
function StepLegend({ as, n, children }: { as: Heading; n: string; children: ReactNode }) {
  return (
    <legend>
      <StepTitle as={as} n={n}>
        {children}
      </StepTitle>
    </legend>
  );
}

/** Étape faite de plusieurs groupes : une section titrée. */
function StepSection({ as, n, title, intro, className = "", children }: { as: Heading; n: string; title: string; intro?: string; className?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className={`min-w-0 ${className}`}>
      <StepTitle as={as} id={id} n={n}>
        {title}
      </StepTitle>
      {intro ? <p className="text-muted mt-2 mb-6">{intro}</p> : <div className="mb-6" />}
      {children}
    </section>
  );
}

/** Choix court (sans / avec…) en pastille. */
function Pill({ name, checked, onChange, children }: { name: string; checked: boolean; onChange: () => void; children: ReactNode }) {
  return (
    <label className="border-control-border has-checked:bg-accent has-checked:text-accent-foreground has-checked:border-accent has-focus-visible:outline-accent flex min-h-11 cursor-pointer items-center justify-center rounded-full border px-5 py-2 text-center text-sm transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {children}
    </label>
  );
}

// ─── II. Mesures du livre ────────────────────────────────────

function BookMeasurements({ draft, model, size, onChange }: { draft: CustomizerDraft; model?: CustomModel; size?: CustomSize; onChange: (patch: Partial<CustomizerDraft>) => void }) {
  const hintId = useId();
  const d = dimensionsOf(draft);
  const inputs = [
    { key: "height", label: "Hauteur" },
    { key: "width", label: "Largeur" },
    { key: "thickness", label: "Épaisseur" },
  ] as const;

  // Conseil de taille, dès que les trois mesures sont saisies
  let advice: ReactNode = null;
  if (model && validDimensions(d)) {
    const best = fittingSize(model, d);
    const pick = (s: CustomSize) => (
      <Button variant="link" className="ml-1 text-base" onClick={() => onChange({ size: s.id })}>
        Choisir la taille {s.label}
      </Button>
    );
    if (!best) advice = <>Ton livre dépasse la plus grande taille : écris-moi pour une pièce sur mesure.</>;
    else if (!size) advice = <>La taille {best.label} convient à ton livre. {pick(best)}</>;
    else if (!fitsSize(size, d)) advice = <>Ton livre dépasse la taille {size.label} ; la taille {best.label} lui convient. {pick(best)}</>;
    else if (best.id !== size.id) advice = <>Ton livre entre dans la taille {size.label}, mais la taille {best.label} lui suffit. {pick(best)}</>;
    else advice = <>Ton livre entre bien dans la taille {size.label}.</>;
  }

  return (
    <fieldset className="mt-10" aria-describedby={hintId}>
      <legend className="text-heading font-serif text-xl">Les mesures de ton livre</legend>
      <p id={hintId} className="text-muted mt-1 text-sm">
        Livre fermé, en centimètres (ex. 21,5).
      </p>
      <div className="mt-4 grid max-w-xl grid-cols-3 gap-3 sm:gap-5">
        {inputs.map(({ key, label }) => (
          <label key={key} className="block min-w-0">
            <span className="text-sm font-medium">{label}</span>
            <span className="relative block">
              <input
                type="text"
                inputMode="decimal"
                autoComplete="off"
                maxLength={5}
                value={draft[key]}
                onChange={(e) => onChange({ [key]: e.target.value } as Partial<CustomizerDraft>)}
                className={`${field} pr-10`}
              />
              <span aria-hidden className="text-muted pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm">
                cm
              </span>
            </span>
          </label>
        ))}
      </div>
      <p aria-live="polite" className="mt-4 font-serif text-lg leading-snug italic">
        {advice}
      </p>
    </fieldset>
  );
}

// ─── III. Tissus ─────────────────────────────────────────────

function FabricChoice({ name, legend, fabrics, value, onChange }: { name: string; legend: string; fabrics: Fabric[]; value?: string; onChange: (slug: string) => void }) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-heading mb-4 font-serif text-xl">{legend}</legend>
      <div className="grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
        {fabrics.map((t) => (
          <label key={t.slug} className="group has-focus-visible:outline-accent relative flex cursor-pointer flex-col items-center gap-3 p-1 text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-3">
            <input type="radio" name={name} value={t.slug} checked={value === t.slug} onChange={() => onChange(t.slug)} className="sr-only" />
            <span className="ring-heading/30 group-has-checked:ring-accent group-has-checked:ring-offset-background relative block aspect-square w-full max-w-28 overflow-hidden rounded-full ring-1 transition-shadow group-has-checked:ring-2 group-has-checked:ring-offset-4">
              <Image src={t.image.src} alt="" fill sizes="(min-width: 640px) 112px, 30vw" className="object-cover" />
            </span>
            <span className="group-has-checked:text-heading font-serif text-base leading-tight group-has-checked:italic sm:text-lg">{t.title}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// ─── V. Broderie ─────────────────────────────────────────────

function Embroidery({
  as,
  n,
  draft,
  model,
  threads,
  onChange,
}: {
  as: Heading;
  n: string;
  draft: CustomizerDraft;
  model?: CustomModel;
  threads: EmbroideryThread[];
  onChange: (patch: Partial<CustomizerDraft>) => void;
}) {
  const countId = useId();
  const max = model?.embroideryMaxLength ?? 20;
  return (
    <fieldset className="min-w-0">
      <StepLegend as={as} n={n}>
        La broderie
      </StepLegend>
      <p className="text-muted mt-2 mb-6">Un prénom, une date, un petit mot, brodé sur la pièce.</p>
      <div className="flex flex-wrap gap-2">
        <Pill name="embroider" checked={!draft.embroider} onChange={() => onChange({ embroider: false })}>
          Sans broderie
        </Pill>
        <Pill name="embroider" checked={draft.embroider} onChange={() => onChange({ embroider: true })}>
          Avec broderie{model?.embroideryExtra ? ` (+ ${formatPrice(model.embroideryExtra)})` : ""}
        </Pill>
      </div>
      {draft.embroider && (
        <div className="mt-6 space-y-8">
          <label className="block max-w-md">
            <span className="text-sm font-medium">Le texte à broder</span>
            <input
              type="text"
              autoComplete="off"
              maxLength={max}
              value={draft.embroideryText}
              onChange={(e) => onChange({ embroideryText: e.target.value })}
              aria-describedby={countId}
              className={field}
            />
            <span id={countId} className="text-muted mt-1 block text-sm">
              {[...draft.embroideryText].length} / {max} caractères
            </span>
          </label>
          <fieldset>
            <legend className="text-heading font-serif text-xl">La couleur du fil</legend>
            <div className="mt-4 flex flex-wrap gap-x-3 gap-y-4">
              {threads.map((t) => (
                <label
                  key={t.slug}
                  className="group has-focus-visible:outline-accent flex w-20 cursor-pointer flex-col items-center gap-2 p-1 text-center has-focus-visible:outline-2 has-focus-visible:outline-offset-3"
                >
                  <input type="radio" name="thread" value={t.slug} checked={draft.thread === t.slug} onChange={() => onChange({ thread: t.slug })} className="sr-only" />
                  <span
                    aria-hidden
                    className="ring-heading/30 group-has-checked:ring-accent group-has-checked:ring-offset-background block size-11 rounded-full ring-1 transition-shadow group-has-checked:ring-2 group-has-checked:ring-offset-4"
                    style={{ backgroundColor: t.color }}
                  />
                  <span className="group-has-checked:text-heading text-sm leading-tight group-has-checked:italic">{t.title}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}
    </fieldset>
  );
}

// ─── Ta pièce : aperçu, récapitulatif, prix ──────────────────

function Summary({
  heading: Tag,
  model,
  size,
  draft,
  exterior,
  lining,
  thread,
  withEmbroidery,
  price,
  note,
}: {
  heading: Heading;
  model?: CustomModel;
  size?: CustomSize;
  draft: CustomizerDraft;
  exterior?: Fabric;
  lining?: Fabric;
  thread?: EmbroideryThread;
  withEmbroidery: boolean;
  price?: number;
  note: string;
}) {
  const titleId = useId();
  const [view, setView] = useState<PreviewView>("exterior");
  const d = dimensionsOf(draft);
  const embroideryText = draft.embroideryText.trim();
  // L'intérieur n'existe que pour la couverture
  const shownView: PreviewView = model?.shape === "cover" ? view : "exterior";
  const rows: [string, string | undefined][] = [
    ["Modèle", model?.title],
    ["Taille", size?.label],
    ["Ton livre", validDimensions(d) ? `${formatCm(d.height)} × ${formatCm(d.width)} × ${formatCm(d.thickness)} cm` : undefined],
    ["Extérieur", exterior?.title],
    ["Doublure", lining?.title],
    ["Bordure", draft.ruffle === "none" ? "Sans" : `Froufrou, ${draft.ruffle === "exterior" ? "tissu extérieur" : "doublure"}`],
  ];
  if (withEmbroidery) {
    rows.push(["Broderie", !draft.embroider ? "Sans" : embroideryText ? `« ${embroideryText} »${thread ? `, fil ${thread.title.toLowerCase()}` : ""}` : undefined]);
  }

  return (
    <section aria-labelledby={titleId} className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
      <div className="lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]">
        <Tag id={titleId} className="text-2xl sm:text-3xl">
          Ta pièce
        </Tag>
        <figure className="arch border-heading/45 bg-surface mt-6 border p-2 sm:p-3 lg:mx-auto lg:max-w-72 xl:max-w-80">
          <PiecePreview
            shape={model?.shape ?? "cover"}
            {...proportions(d, size)}
            exterior={exterior?.look}
            lining={lining?.look}
            ruffle={draft.ruffle}
            embroidery={draft.embroider && withEmbroidery && embroideryText ? { text: embroideryText, color: thread?.color } : undefined}
            view={shownView}
            label={previewLabel({ model, exterior, lining, ruffle: draft.ruffle, embroidery: draft.embroider && withEmbroidery ? embroideryText : "", thread, view: shownView })}
          />
          <figcaption className="text-muted px-2 pt-1 pb-2 text-center font-serif text-sm italic">
            {!model
              ? "Choisis un modèle : ta pièce se dessine au fil de tes choix."
              : model.shape === "pouch"
                ? "La doublure se voit à l'ouverture, autour du livre."
                : shownView === "interior"
                  ? "Dépliée : la doublure au centre, les rabats qui tiennent le livre."
                  : "Le coin replié montre la doublure."}
          </figcaption>
        </figure>
        {model?.shape === "cover" && (
          <div role="group" aria-label="Vue de l'aperçu" className="mt-4 flex justify-center gap-2">
            {(
              [
                ["exterior", "Extérieur"],
                ["interior", "Intérieur"],
              ] as const
            ).map(([value, text]) => (
              <button
                key={value}
                type="button"
                aria-pressed={view === value}
                onClick={() => setView(value)}
                className="border-control-border aria-pressed:bg-accent aria-pressed:text-accent-foreground aria-pressed:border-accent focus-visible:outline-accent min-h-11 cursor-pointer rounded-full border px-5 text-sm transition-colors"
              >
                {text}
              </button>
            ))}
          </div>
        )}
        <dl className="divide-border border-border mt-6 divide-y border-y text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="text-muted">{label}</dt>
              <dd className={`text-right ${value ? "" : "text-muted italic"}`}>{value ?? "à choisir"}</dd>
            </div>
          ))}
        </dl>
        <p className="text-heading mt-4 flex items-baseline justify-between gap-4 font-serif text-xl italic">
          <span>Total</span>
          <span>{price != null ? formatPrice(price) : "—"}</span>
        </p>
        <p className="text-muted mt-3 text-sm leading-relaxed">{note}</p>
      </div>
    </section>
  );
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Proportions dessinées : mesures du livre, sinon dimensions maximales de la taille, sinon un livre courant. */
function proportions(d: Dimensions, size?: CustomSize) {
  const measured = validDimensions(d);
  const width = measured ? d.width : (size?.maxWidth ?? 15);
  const height = measured ? d.height : (size?.maxHeight ?? width * 1.45);
  const thickness = measured ? d.thickness : (size?.maxThickness ?? 3);
  return { ratio: clamp(height / width, 0.6, 1.9), thicknessRatio: clamp(thickness / width, 0.04, 0.45), widthCm: width };
}

/** Ce que montre l'aperçu, pour les lecteurs d'écran. */
function previewLabel(p: {
  model?: CustomModel;
  exterior?: Fabric;
  lining?: Fabric;
  ruffle: CustomizerDraft["ruffle"];
  embroidery: string;
  thread?: EmbroideryThread;
  view: PreviewView;
}) {
  if (!p.model) return "Aperçu dessiné : aucun modèle choisi pour l'instant.";
  return [
    `Aperçu dessiné${p.view === "interior" ? ", vue de l'intérieur dépliée" : ""} : ${p.model.title.toLowerCase()}`,
    p.exterior ? `en tissu ${p.exterior.title}` : "",
    p.lining ? `doublée en ${p.lining.title}` : "",
    p.ruffle === "none" ? "sans bordure" : `avec bordure froufrou dans le tissu ${p.ruffle === "exterior" ? "extérieur" : "de la doublure"}`,
    p.embroidery ? `brodée « ${p.embroidery} »${p.thread ? ` en fil ${p.thread.title.toLowerCase()}` : ""}` : "",
  ]
    .filter(Boolean)
    .join(", ")
    .concat(".");
}

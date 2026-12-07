import Image from "next/image";
import { eventDateTag, formatEventDate, lastDay } from "@/lib/events";
import type { PastEventsSection as PastEventsData, ShopEvent, UpcomingEventsSection as UpcomingEventsData } from "@/lib/types";
import { ShowUntil } from "../ui/show-until";
import { CenteredHeader } from "./misc-sections";
import { Cta, Eyebrow, type HeadingTag } from "./shared";

/** Libellé au-dessus du nom quand le rendez-vous n'en a pas. */
const KIND_LABEL: Record<ShopEvent["kind"], string> = {
  event: "Rendez-vous",
  collection: "Nouvelle collection",
  product: "Nouveauté",
};

/** Titre des rendez-vous : un niveau sous celui de la section (jamais de saut de niveau). */
const itemHeading = (as: HeadingTag) => (as === "h1" ? "h2" : "h3");

/** Titre de section visible, ou à défaut réservé aux lecteurs d'écran (structure des titres). */
function SectionHeader({ eyebrow, title, intro, as, fallback }: { eyebrow?: string; title?: string; intro?: string; as: HeadingTag; fallback: string }) {
  if (title) return <CenteredHeader eyebrow={eyebrow} title={title} intro={intro} as={as} />;
  const Tag = as;
  return <Tag className="sr-only">{fallback}</Tag>;
}

const placeLine = (e: ShopEvent) => [e.place, e.city].filter(Boolean).join(", ");

// ─── Prochains rendez-vous / annonces ────────────────────────

/** Étiquette façon calendrier (le jour, le mois), posée sur la photo. Doublon visuel de la date écrite. */
function DateTag({ event, className = "" }: { event: ShopEvent; className?: string }) {
  const tag = event.startDate ? eventDateTag(event.startDate, event.endDate) : null;
  return (
    <div aria-hidden className={`arch bg-background border-heading/45 text-heading grid min-w-20 place-items-center border px-3 py-2 text-center ${className}`}>
      {tag ? (
        <>
          <span className="font-serif text-4xl leading-none italic">{tag.day}</span>
          <span className="mt-1 text-xs font-medium tracking-[0.2em] uppercase">{tag.month}</span>
        </>
      ) : (
        <span className="py-1 font-serif text-2xl italic">Bientôt</span>
      )}
    </div>
  );
}

/** « Quand » et « Où » sous forme de liste de définitions (lue « Quand : samedi 13 décembre »). */
function EventFacts({ event }: { event: ShopEvent }) {
  const where = placeLine(event);
  return (
    <dl className="border-border grid gap-x-6 gap-y-4 border-t pt-5 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
      <div>
        <dt className="text-muted text-xs font-medium tracking-[0.15em] uppercase">{event.kind === "event" ? "Quand" : "Sortie"}</dt>
        <dd className="mt-1 font-serif text-xl">
          {event.startDate ? <time dateTime={event.startDate}>{formatEventDate(event.startDate, event.endDate)}</time> : "Bientôt"}
          {event.hours && <span className="text-muted block text-base not-italic">{event.hours}</span>}
        </dd>
      </div>
      {where && (
        <div>
          <dt className="text-muted text-xs font-medium tracking-[0.15em] uppercase">Où</dt>
          <dd className="mt-1 font-serif text-xl">{where}</dd>
        </div>
      )}
    </dl>
  );
}

function UpcomingEvent({ event, as }: { event: ShopEvent; as: "h2" | "h3" }) {
  const Heading = as;
  const image = event.image ?? event.photos[0];
  return (
    // Carte en paysage dans le cadre signature : photo à gauche, infos à droite (empilées sous lg)
    <article className="reveal arch border-heading/45 bg-surface grid overflow-hidden border lg:grid-cols-12">
      {image && (
        <div className="relative aspect-[3/2] sm:aspect-[21/9] lg:col-span-7 lg:aspect-auto lg:min-h-80">
          <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1280px) 700px, (min-width: 1024px) 55vw, 100vw" className="object-cover" />
          <DateTag event={event} className="absolute top-4 left-4" />
        </div>
      )}
      {/* Tablette : présentation et infos pratiques côte à côte, pour rester peu haut */}
      <div className={`grid content-center gap-4 p-6 sm:p-8 md:grid-cols-2 md:gap-8 lg:grid-cols-1 lg:gap-4 lg:p-10 ${image ? "lg:col-span-5" : "lg:col-span-12"}`}>
        <div className="space-y-4">
          {!image && <DateTag event={event} className="w-fit" />}
          <Eyebrow>{event.label ?? KIND_LABEL[event.kind]}</Eyebrow>
          <Heading className="text-3xl sm:text-4xl">{event.title}</Heading>
          {event.text && <p className="text-muted">{event.text}</p>}
        </div>
        <div className="space-y-5 self-end lg:self-auto">
          <EventFacts event={event} />
          {event.cta && <Cta link={event.cta} />}
        </div>
      </div>
    </article>
  );
}

export function UpcomingEventsSection({ section, as }: { section: UpcomingEventsData; as: HeadingTag }) {
  const { events } = section;
  if (!events.length) return null;

  const content = (
    <section className="py-12 md:py-16">
      <div className="container-site">
        <SectionHeader eyebrow={section.eyebrow} title={section.title} as={as} fallback="Prochainement" />
        <ul role="list" className="space-y-8 md:space-y-10">
          {events.map((e) => {
            const item = (
              <li key={e.slug}>
                <UpcomingEvent event={e} as={itemHeading(as)} />
              </li>
            );
            const end = lastDay(e);
            return end ? (
              <ShowUntil key={e.slug} until={end}>
                {item}
              </ShowUntil>
            ) : (
              item
            );
          })}
        </ul>
      </div>
    </section>
  );

  // Tous datés : la section entière disparaît une fois le dernier rendez-vous passé
  const ends = events.map(lastDay);
  if (ends.every((d): d is string => !!d)) return <ShowUntil until={ends.sort().at(-1)!}>{content}</ShowUntil>;
  return content;
}

// ─── Derniers rendez-vous, avec les photos du stand ──────────

export function PastEventsSection({ section, as }: { section: PastEventsData; as: HeadingTag }) {
  const { events } = section;
  if (!events.length) return null;
  const Heading = itemHeading(as);

  return (
    <section className="py-14 md:py-20">
      <div className="container-site">
        <SectionHeader eyebrow={section.eyebrow} title={section.title} intro={section.intro} as={as} fallback="Derniers rendez-vous" />
        <ol role="list" className="divide-border border-border divide-y border-y">
          {events.map((e, eventIndex) => {
            const where = placeLine(e);
            // Dernier évènement en date, 3 photos ou plus : la 1re en grand (mosaïque)
            const featured = eventIndex === 0 && e.photos.length >= 3;
            return (
              <li key={e.slug} className="reveal grid gap-6 py-10 md:grid-cols-12 md:gap-10 md:py-12">
                <div className="space-y-3 md:col-span-4">
                  {e.startDate && (
                    <p className="text-muted font-serif text-lg italic">
                      <time dateTime={e.startDate}>{formatEventDate(e.startDate, e.endDate)}</time>
                    </p>
                  )}
                  <Heading className="text-3xl sm:text-4xl">{e.title}</Heading>
                  {where && <p className="text-sm font-medium tracking-[0.15em] uppercase">{where}</p>}
                  {e.text && <p className="text-muted text-lg">{e.text}</p>}
                  {e.cta && <Cta link={e.cta} variant="link" />}
                </div>
                {e.photos.length > 0 && (
                  // Mobile : défilement horizontal ; à partir de sm : grille de 3
                  // (mosaïque : 1re photo sur 2 colonnes et 2 rangées, les suivantes à côté)
                  <ul
                    role="list"
                    aria-label={`Photos du stand — ${e.title}`}
                    className="scrollbar-thin flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0 md:col-span-8 lg:gap-4"
                  >
                    {e.photos.map((photo, i) => {
                      const big = featured && i === 0;
                      return (
                        <li key={photo.src} className={`shrink-0 snap-start sm:w-auto ${big ? "w-[80%] sm:col-span-2 sm:row-span-2" : "w-[62%]"}`}>
                          <div className={`bg-surface rounded-card relative overflow-hidden ${big ? "aspect-[4/5] sm:aspect-auto sm:h-full" : "aspect-[4/5]"}`}>
                            <Image
                              src={photo.src}
                              alt={photo.alt}
                              fill
                              sizes={big ? "(min-width: 768px) 42vw, (min-width: 640px) 62vw, 80vw" : "(min-width: 768px) 20vw, (min-width: 640px) 30vw, 62vw"}
                              className="object-cover"
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
        {section.cta && (
          <div className="mt-10 text-center">
            <Cta link={section.cta} variant="link" />
          </div>
        )}
      </div>
    </section>
  );
}

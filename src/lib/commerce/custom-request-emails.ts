/**
 * Emails d'une demande de personnalisation (format + tissu + message).
 * Fonctions pures, mêmes contraintes que ./email-templates.ts (tableaux,
 * styles en ligne, images en URL absolue).
 *
 * Sécurité : l'adresse du visiteur n'est pas vérifiée. L'accusé de réception
 * qui lui est envoyé ne reprend donc rien de ce qu'il a tapé (ni prénom ni
 * message), pour que le formulaire ne serve pas à envoyer du texte arbitraire
 * à un tiers. Seule la boutique reçoit le message complet.
 */
import type { CustomFormat, CustomPreview, Fabric } from "@/lib/types";
import type { CustomRequest } from "@/lib/customization";
import { C, esc, price, SANS, SERIF } from "./email-templates";

export type CustomRequestEmailInput = {
  request: CustomRequest;
  format: CustomFormat;
  fabric: Fabric;
  preview?: CustomPreview;
};

export type CustomRequestEmailContext = {
  shopName: string;
  /** URL publique du site, sans slash final. */
  siteUrl: string;
  contactEmail: string;
  signOff: string;
  signature: string;
};

const abs = (siteUrl: string, src: string) => (/^https?:\/\//.test(src) ? src : `${siteUrl}${src}`);
const sourceLabel = (p: CustomPreview) => (p.source === "ai" ? "Aperçu généré par IA (non contractuel)" : "Photo d'une pièce déjà cousue (non contractuelle)");

/** Bloc visuel : l'aperçu s'il existe, sinon le format et le tissu côte à côte. */
function visual(input: CustomRequestEmailInput, siteUrl: string) {
  const img = (src: string, alt: string, w: number, h: number) =>
    `<img src="${esc(abs(siteUrl, src))}" width="${w}" height="${h}" alt="${esc(alt)}" style="display:block;width:${w}px;height:${h}px;object-fit:cover;border-radius:6px;background:${C.background};">`;
  if (input.preview) {
    return `<table role="presentation" cellpadding="0" cellspacing="0"><tr><td>${img(input.preview.image.src, input.preview.image.alt, 240, 300)}</td></tr>
      <tr><td style="padding-top:6px;font-family:${SANS};font-size:12px;color:${C.muted};">${esc(sourceLabel(input.preview))}</td></tr></table>`;
  }
  return `<table role="presentation" cellpadding="0" cellspacing="0"><tr>
      <td style="padding-right:12px;">${img(input.format.image.src, input.format.image.alt, 150, 188)}</td>
      <td>${img(input.fabric.image.src, input.fabric.image.alt, 150, 150)}</td>
    </tr></table>`;
}

function recapRows(input: CustomRequestEmailInput) {
  const { format, fabric } = input;
  const row = (label: string, value: string) => `
      <tr>
        <td valign="top" style="padding:6px 16px 6px 0;font-family:${SANS};font-size:13px;color:${C.muted};white-space:nowrap;">${label}</td>
        <td valign="top" style="padding:6px 0;font-family:${SANS};font-size:15px;color:${C.foreground};">${value}</td>
      </tr>`;
  return [
    row("Format", `<span style="font-family:${SERIF};font-size:17px;">${esc(format.title)}</span>${format.dimensions ? `<br><span style="color:${C.muted};font-size:13px;">${esc(format.dimensions)}</span>` : ""}`),
    row("Tissu", `<span style="font-family:${SERIF};font-size:17px;">${esc(fabric.title)}</span>`),
    format.priceFrom != null ? row("Prix indicatif", `à partir de ${price(format.priceFrom)}`) : "",
  ].join("");
}

/** Notification à la boutique : tout pour répondre (« Répondre » écrit directement au visiteur). */
export function customRequestShopEmail(input: CustomRequestEmailInput, ctx: CustomRequestEmailContext) {
  const { request: r, format, fabric } = input;
  const subject = `✂️ Demande de personnalisation · ${format.title} · ${fabric.title}`;
  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:24px 16px;background:${C.background};font-family:${SANS};color:${C.foreground};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:${C.surface};border:1px solid ${C.border};border-radius:16px;">
    <tr><td style="padding:28px;">
      <div style="font-family:${SERIF};font-size:24px;padding-bottom:4px;">Nouvelle demande de personnalisation</div>
      <div style="color:${C.muted};font-size:14px;padding-bottom:20px;">De ${esc(r.name)} · <a href="mailto:${esc(r.email)}" style="color:${C.foreground};">${esc(r.email)}</a></div>
      ${visual(input, ctx.siteUrl)}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;">${recapRows(input)}</table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;background:${C.background};border-radius:12px;">
        <tr><td style="padding:16px;font-size:15px;line-height:1.6;">
          <div style="font-family:${SERIF};font-size:18px;padding-bottom:6px;">Son message</div>
          ${r.comment ? esc(r.comment).replace(/\n/g, "<br>") : `<span style="color:${C.muted};">(pas de message)</span>`}
        </td></tr>
      </table>
      <p style="margin:20px 0 0;font-size:14px;color:${C.muted};">Pour répondre à ${esc(r.name)}, réponds simplement à cet email.</p>
    </td></tr>
  </table>
</body></html>`;
  const text = [
    subject,
    "",
    `De : ${r.name} <${r.email}>`,
    `Format : ${format.title}${format.dimensions ? ` (${format.dimensions})` : ""}`,
    `Tissu : ${fabric.title}`,
    ...(format.priceFrom != null ? [`Prix indicatif : à partir de ${price(format.priceFrom)}`] : []),
    ...(input.preview ? [`Aperçu : ${abs(ctx.siteUrl, input.preview.image.src)} (${sourceLabel(input.preview)})`] : ["Aperçu : aucun pour cette association"]),
    "",
    "Son message :",
    r.comment || "(pas de message)",
    "",
    `Pour répondre à ${r.name}, réponds simplement à cet email.`,
  ].join("\n");
  return { subject, html, text };
}

/** Accusé de réception au visiteur (sans rien reprendre de ce qu'il a tapé, cf. en-tête). */
export function customRequestCustomerEmail(input: CustomRequestEmailInput, ctx: CustomRequestEmailContext) {
  const { format, fabric } = input;
  const subject = `Ta demande de personnalisation est bien arrivée · ${ctx.shopName}`;
  const intro = "Ta demande est bien arrivée à l'atelier, merci ! Je la regarde avec attention et je te réponds très vite par email pour en parler : délais, prix, petits détails.";
  const disclaimer = "L'aperçu montré sur le site est non contractuel : chaque pièce est coupée et cousue à la main, le placement des motifs et les teintes varient d'une pièce à l'autre.";
  const sign = [ctx.signOff, ctx.signature].filter(Boolean);
  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.background};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(`${format.title} · ${fabric.title} : je te réponds très vite.`)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.background};">
    <tr><td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
        <tr><td align="center" style="padding-bottom:24px;">
          <a href="${ctx.siteUrl}"><img src="${ctx.siteUrl}/images/email-logo.png" width="180" alt="${esc(ctx.shopName)}" style="display:block;width:180px;height:auto;border:0;"></a>
        </td></tr>
        <tr><td style="background:${C.surface};border:1px solid ${C.border};border-radius:20px;padding:36px 28px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr><td style="font-family:${SERIF};font-size:30px;line-height:1.2;color:${C.foreground};padding-bottom:16px;">Merci !</td></tr>
            <tr><td style="font-family:${SANS};font-size:16px;line-height:1.6;color:${C.foreground};padding-bottom:24px;">${esc(intro)}</td></tr>
            <tr><td style="font-family:${SANS};font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${C.muted};padding-bottom:12px;">Ta demande</td></tr>
            <tr><td>${visual(input, ctx.siteUrl)}</td></tr>
            <tr><td style="padding-top:12px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${recapRows(input)}</table></td></tr>
            <tr><td style="padding-top:16px;font-family:${SANS};font-size:13px;line-height:1.6;color:${C.muted};">${esc(disclaimer)}</td></tr>
            <tr><td style="padding-top:28px;font-family:${SANS};font-size:15px;line-height:1.6;color:${C.foreground};">
              Une précision à ajouter ? Réponds simplement à cet email.
              ${sign.length ? `<div style="font-family:${SERIF};font-size:22px;font-style:italic;padding-top:16px;">${sign.map(esc).join("<br>")}</div>` : ""}
            </td></tr>
          </table>
        </td></tr>
        <tr><td align="center" style="padding:24px 8px 0;font-family:${SANS};font-size:12px;line-height:1.7;color:${C.muted};">
          <a href="${ctx.siteUrl}" style="color:${C.foreground};">${esc(ctx.shopName)}</a>
          · <a href="mailto:${esc(ctx.contactEmail)}" style="color:${C.foreground};">${esc(ctx.contactEmail)}</a><br>
          Tu reçois cet email suite à une demande faite sur ${esc(ctx.siteUrl.replace(/^https?:\/\//, ""))}. Si ce n'est pas toi, ignore-le simplement.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  const text = [
    "Merci !",
    "",
    intro,
    "",
    "TA DEMANDE",
    `Format : ${format.title}${format.dimensions ? ` (${format.dimensions})` : ""}`,
    `Tissu : ${fabric.title}`,
    ...(format.priceFrom != null ? [`Prix indicatif : à partir de ${price(format.priceFrom)}`] : []),
    "",
    disclaimer,
    "",
    "Une précision à ajouter ? Réponds simplement à cet email.",
    "",
    ...sign,
    "",
    `${ctx.shopName} · ${ctx.siteUrl}`,
    "Si ce n'est pas toi qui as fait cette demande, ignore simplement cet email.",
  ].join("\n");
  return { subject, html, text };
}

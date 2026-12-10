/**
 * Gabarits des emails de commande (HTML + texte brut).
 *
 * Contraintes des messageries (Gmail, Outlook, Apple Mail…) : mise en page en
 * tableaux, styles en ligne, polices système, images en URL absolue. Fichier
 * sans dépendance (fonctions pures) pour pouvoir le prévisualiser et le tester.
 */
import { siteConfig } from "@/config/site";
import type { OrderEmailTexts } from "@/lib/types";
import type { OrderSummary } from "./orders";

export type EmailContext = {
  shopName: string;
  /** URL publique du site, sans slash final. */
  siteUrl: string;
  contactEmail: string;
  instagram?: string;
  /** Textes personnels de la boutique (Réglages → Email de confirmation). */
  texts: OrderEmailTexts;
};

// Palette de la boutique (src/config/site.ts → emailColors, reprise de theme.css)
const C = siteConfig.emailColors;
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const price = (n: number) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);
const country = (code: string) => {
  try {
    return new Intl.DisplayNames(["fr"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};
const firstName = (name: string) => name.trim().split(/\s+/)[0] || "";

function addressLines(o: OrderSummary) {
  const a = o.shippingAddress;
  return [a.name, a.line1, a.line2, `${a.postalCode} ${a.city}`.trim(), a.country ? country(a.country) : ""].filter(Boolean);
}

function itemsRows(o: OrderSummary) {
  return o.items
    .map(
      (i) => `
      <tr>
        <td width="64" valign="top" style="padding:12px 0;">
          ${
            i.image
              ? `<img src="${esc(i.image)}" width="56" height="72" alt="" style="display:block;width:56px;height:72px;object-fit:cover;border-radius:8px;background:${C.background};">`
              : `<div style="width:56px;height:72px;border-radius:8px;background:${C.background};"></div>`
          }
        </td>
        <td valign="top" style="padding:12px 12px;font-family:${SANS};font-size:15px;line-height:1.4;color:${C.foreground};">
          <div style="font-family:${SERIF};font-size:17px;">${esc(i.title)}</div>
          <div style="color:${C.muted};font-size:13px;">${[i.variantLabel, `Quantité : ${i.quantity}`].filter(Boolean).map(esc).join(" · ")}</div>
          ${i.details?.length ? `<div style="color:${C.muted};font-size:13px;padding-top:4px;">${i.details.map(esc).join("<br>")}</div>` : ""}
        </td>
        <td valign="top" align="right" style="padding:12px 0;font-family:${SANS};font-size:15px;color:${C.foreground};white-space:nowrap;">${price(i.unitPrice * i.quantity)}</td>
      </tr>`,
    )
    .join("");
}

/** Lignes de texte brut d'un article (récapitulatif de personnalisation en retrait). */
const itemText = (i: OrderSummary["items"][number]) => [
  `- ${i.quantity} × ${i.title}${i.variantLabel ? ` (${i.variantLabel})` : ""} : ${price(i.unitPrice * i.quantity)}`,
  ...(i.details ?? []).map((d) => `    ${d}`),
];

/** Mot laissé par le client, dans un encadré. */
const commentBlock = (o: OrderSummary, title: string) =>
  o.comment
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;background:${C.background};border-radius:12px;">
        <tr><td style="padding:16px;font-family:${SANS};font-size:14px;line-height:1.6;color:${C.foreground};">
          <div style="font-family:${SERIF};font-size:18px;padding-bottom:6px;">${title}</div>
          ${esc(o.comment).replace(/\n/g, "<br>")}
        </td></tr>
      </table>`
    : "";

function totalsRows(o: OrderSummary) {
  const row = (label: string, value: string, strong = false) => `
      <tr>
        <td style="padding:4px 0;font-family:${SANS};font-size:${strong ? 16 : 14}px;color:${strong ? C.foreground : C.muted};${strong ? "font-weight:bold;" : ""}">${label}</td>
        <td align="right" style="padding:4px 0;font-family:${SANS};font-size:${strong ? 16 : 14}px;color:${C.foreground};${strong ? "font-weight:bold;" : ""}white-space:nowrap;">${value}</td>
      </tr>`;
  return [
    row("Sous-total", price(o.totals.subtotal)),
    row(`Livraison${o.shippingMethod ? ` · ${esc(o.shippingMethod)}` : ""}`, o.totals.shipping ? price(o.totals.shipping) : "Offerte"),
    o.totals.discount ? row("Réduction", `−${price(o.totals.discount)}`) : "",
    row("Total", price(o.totals.total), true),
  ].join("");
}

/** Email de confirmation envoyé au client. */
export function customerConfirmationEmail(o: OrderSummary, ctx: EmailContext) {
  const name = firstName(o.customer.name);
  const hello = name ? `Merci ${esc(name)} !` : "Merci !";
  const subject = `Merci pour ta commande ✨ (${o.number})`;
  const preheader = "Ta commande est bien enregistrée, je m'en occupe avec soin.";

  const html = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.background};">
  <!-- Texte d'aperçu (affiché dans la liste des emails) -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.background};">
    <tr><td align="center" style="padding:32px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">

        <tr><td align="center" style="padding-bottom:24px;">
          <a href="${ctx.siteUrl}"><img src="${ctx.siteUrl}/images/email-logo.png" width="180" alt="${esc(ctx.shopName)}" style="display:block;width:180px;height:auto;border:0;"></a>
        </td></tr>

        <tr><td style="background:${C.surface};border:1px solid ${C.border};border-radius:20px;padding:36px 28px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr><td style="font-family:${SERIF};font-size:30px;line-height:1.2;color:${C.foreground};padding-bottom:16px;">${hello}</td></tr>
            <tr><td style="font-family:${SANS};font-size:16px;line-height:1.6;color:${C.foreground};">
              ${ctx.texts.intro.map((p, i, all) => `<p style="margin:0${i < all.length - 1 ? " 0 14px" : ""};">${esc(p)}</p>`).join("\n              ")}
            </td></tr>

            <tr><td style="padding:24px 0 8px;">
              <div style="height:1px;background:${C.border};"></div>
            </td></tr>

            <tr><td style="font-family:${SANS};font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${C.muted};padding-top:8px;">Ta commande · ${esc(o.number)}</td></tr>
            <tr><td>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-bottom:1px solid ${C.border};">${itemsRows(o)}</table>
            </td></tr>
            <tr><td style="padding-top:12px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${totalsRows(o)}</table>
              ${commentBlock(o, "Ton petit mot")}
            </td></tr>

            <tr><td style="padding-top:28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.background};border-radius:14px;">
                <tr><td style="padding:20px;font-family:${SANS};font-size:14px;line-height:1.6;color:${C.foreground};">
                  <div style="font-family:${SERIF};font-size:18px;padding-bottom:6px;">Et maintenant ?</div>
                  ${esc(ctx.texts.nextSteps)}
                  <div style="padding-top:14px;color:${C.muted};">Livraison à :<br><span style="color:${C.foreground};">${addressLines(o).map(esc).join("<br>")}</span></div>
                </td></tr>
              </table>
            </td></tr>

            <tr><td style="padding-top:28px;font-family:${SANS};font-size:15px;line-height:1.6;color:${C.foreground};">
              Une question, un petit mot ? Réponds simplement à cet email, je te lis avec plaisir.
              <div style="font-family:${SERIF};font-size:22px;font-style:italic;padding-top:16px;">${[ctx.texts.signOff, ctx.texts.signature].filter(Boolean).map(esc).join("<br>")}</div>
            </td></tr>
          </table>
        </td></tr>

        <tr><td align="center" style="padding:24px 8px 0;font-family:${SANS};font-size:12px;line-height:1.7;color:${C.muted};">
          <a href="${ctx.siteUrl}" style="color:${C.foreground};">${esc(ctx.shopName)}</a>
          ${ctx.instagram ? ` · <a href="${esc(ctx.instagram)}" style="color:${C.foreground};">Instagram</a>` : ""}
          · <a href="mailto:${esc(ctx.contactEmail)}" style="color:${C.foreground};">${esc(ctx.contactEmail)}</a><br>
          Tu reçois cet email suite à ta commande sur ${esc(ctx.siteUrl.replace(/^https?:\/\//, ""))}.
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const text = [
    hello,
    "",
    ...ctx.texts.intro,
    "",
    `TA COMMANDE · ${o.number}`,
    ...o.items.flatMap(itemText),
    `Livraison${o.shippingMethod ? ` (${o.shippingMethod})` : ""} : ${o.totals.shipping ? price(o.totals.shipping) : "offerte"}`,
    ...(o.totals.discount ? [`Réduction : −${price(o.totals.discount)}`] : []),
    `Total : ${price(o.totals.total)}`,
    ...(o.comment ? ["", "Ton petit mot :", o.comment] : []),
    "",
    "ET MAINTENANT ?",
    ctx.texts.nextSteps,
    "",
    "Livraison à :",
    ...addressLines(o),
    "",
    "Une question, un petit mot ? Réponds simplement à cet email, je te lis avec plaisir.",
    "",
    ...[ctx.texts.signOff, ctx.texts.signature].filter(Boolean),
    "",
    `${ctx.shopName} · ${ctx.siteUrl}`,
  ].join("\n");

  return { subject, html, text };
}

/** Notification envoyée à la boutique : pratique, tout ce qu'il faut pour expédier. */
export function shopNotificationEmail(o: OrderSummary) {
  const subject = `🛍️ Nouvelle commande ${o.number} · ${price(o.totals.total)}`;
  const stripeUrl = `https://dashboard.stripe.com/payments/${o.stripePaymentIntentId}`;
  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(subject)}</title></head>
<body style="margin:0;padding:24px 16px;background:${C.background};font-family:${SANS};color:${C.foreground};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:${C.surface};border:1px solid ${C.border};border-radius:16px;">
    <tr><td style="padding:28px;">
      <div style="font-family:${SERIF};font-size:24px;padding-bottom:4px;">Nouvelle commande ✨</div>
      <div style="color:${C.muted};font-size:14px;padding-bottom:16px;">${esc(o.number)} · ${new Date(o.createdAt).toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" })}</div>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-bottom:1px solid ${C.border};">${itemsRows(o)}</table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding-top:8px;">${totalsRows(o)}</table>
      ${commentBlock(o, "Son message")}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;background:${C.background};border-radius:12px;">
        <tr><td style="padding:16px;font-size:14px;line-height:1.6;">
          <strong>À expédier via : ${esc(o.shippingMethod || "—")}</strong><br><br>
          ${addressLines(o).map(esc).join("<br>")}<br><br>
          ✉️ <a href="mailto:${esc(o.customer.email)}" style="color:${C.foreground};">${esc(o.customer.email)}</a>${o.customer.phone ? `<br>📞 ${esc(o.customer.phone)}` : ""}
        </td></tr>
      </table>
      <p style="margin:20px 0 0;font-size:14px;"><a href="${stripeUrl}" style="color:${C.foreground};">Voir le paiement dans Stripe →</a></p>
    </td></tr>
  </table>
</body></html>`;
  const text = [
    subject,
    "",
    ...o.items.flatMap(itemText),
    `Total : ${price(o.totals.total)}`,
    ...(o.comment ? ["", "Son message :", o.comment] : []),
    "",
    `À expédier via : ${o.shippingMethod || "—"}`,
    ...addressLines(o),
    `Email : ${o.customer.email}`,
    ...(o.customer.phone ? [`Téléphone : ${o.customer.phone}`] : []),
    "",
    `Stripe : ${stripeUrl}`,
  ].join("\n");
  return { subject, html, text };
}

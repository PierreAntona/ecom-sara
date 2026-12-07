import "server-only";
import { Resend } from "resend";
import { siteConfig } from "@/config/site";
import { getSettings } from "@/lib/catalog";
import { customerConfirmationEmail, shopNotificationEmail } from "./email-templates";
import { customRequestCustomerEmail, type CustomRequestEmailInput, customRequestShopEmail } from "./custom-request-emails";
import type { OrderSummary } from "./orders";

/**
 * Emails de confirmation (client) + notification (boutique), via Resend.
 * Sans RESEND_API_KEY, rien n'est envoyé (pratique en dev).
 * Gabarits : ./email-templates.ts
 */
export async function sendOrderEmails(order: OrderSummary) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) {
    console.info(`[email] Resend non configuré — emails ignorés pour ${order.number}`);
    return;
  }
  const resend = new Resend(key);
  const settings = await getSettings();
  const owner = process.env.EMAIL_SHOP_OWNER;
  const ctx = {
    shopName: settings.name,
    siteUrl: siteConfig.url,
    contactEmail: settings.contactEmail,
    instagram: settings.socials.find((s) => /instagram/i.test(s.href))?.href,
    texts: settings.orderEmail,
  };

  const customer = customerConfirmationEmail(order, ctx);
  const shop = shopNotificationEmail(order);

  const results = await Promise.allSettled([
    order.customer.email &&
      resend.emails.send({
        from,
        to: order.customer.email,
        // Le client peut répondre directement : la réponse arrive chez la boutique
        replyTo: owner || settings.contactEmail || undefined,
        subject: customer.subject,
        html: customer.html,
        text: customer.text,
      }),
    owner &&
      resend.emails.send({
        from,
        to: owner,
        replyTo: order.customer.email || undefined,
        subject: shop.subject,
        html: shop.html,
        text: shop.text,
      }),
  ]);
  for (const r of results) if (r.status === "rejected") console.error("[email]", r.reason);
}

/** Résultat d'envoi d'une demande de personnalisation. */
export type CustomRequestSendResult = "sent" | "skipped" | "failed";

/**
 * Demande de personnalisation : notification à la boutique (« Répondre » écrit au
 * visiteur) + accusé de réception au visiteur. Sans Resend configuré : "skipped"
 * (l'API décide quoi répondre). Échec de la notification boutique → "failed" ;
 * l'accusé de réception, lui, est facultatif.
 */
export async function sendCustomRequestEmails(input: CustomRequestEmailInput): Promise<CustomRequestSendResult> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const owner = process.env.EMAIL_SHOP_OWNER;
  if (!key || !from || !owner) {
    console.info(`[email] Resend non configuré — demande de personnalisation non envoyée (${input.format.slug} + ${input.fabric.slug})`);
    return "skipped";
  }
  const resend = new Resend(key);
  const settings = await getSettings();
  const ctx = {
    shopName: settings.name,
    siteUrl: siteConfig.url,
    contactEmail: settings.contactEmail,
    signOff: settings.orderEmail.signOff,
    signature: settings.orderEmail.signature,
  };

  const shop = customRequestShopEmail(input, ctx);
  const sent = await resend.emails.send({ from, to: owner, replyTo: input.request.email, subject: shop.subject, html: shop.html, text: shop.text });
  if (sent.error) {
    console.error("[email] demande de personnalisation", sent.error);
    return "failed";
  }

  const customer = customRequestCustomerEmail(input, ctx);
  const ack = await resend.emails
    .send({ from, to: input.request.email, replyTo: owner, subject: customer.subject, html: customer.html, text: customer.text })
    .catch((err: unknown) => ({ error: err }));
  if (ack.error) console.error("[email] accusé de réception", ack.error);
  return "sent";
}

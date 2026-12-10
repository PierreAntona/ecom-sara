import "server-only";
import { Resend } from "resend";
import { siteConfig } from "@/config/site";
import { getSettings } from "@/lib/catalog";
import { customerConfirmationEmail, shopNotificationEmail } from "./email-templates";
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

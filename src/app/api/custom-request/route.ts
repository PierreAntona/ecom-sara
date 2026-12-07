import { NextResponse } from "next/server";
import { getCustomization, getSettings } from "@/lib/catalog";
import { sendCustomRequestEmails } from "@/lib/commerce/email";
import { findPreview, parseCustomRequest } from "@/lib/customization";

/**
 * POST { format, fabric, name, email, comment, website } → { ok: true }
 * Demande de personnalisation envoyée par email à la boutique (page /personnalisation).
 * Le format et le tissu sont relus dans le catalogue : seuls ceux proposés sont acceptés.
 * `website` est un champ piège invisible : rempli, c'est un robot (réponse « ok », rien n'est envoyé).
 */
export async function POST(request: Request) {
  const parsed = parseCustomRequest(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });
  const req = parsed.data;
  if (req.website) return NextResponse.json({ ok: true });

  const customization = await getCustomization();
  const format = customization.formats.find((f) => f.slug === req.format);
  const fabric = customization.fabrics.find((t) => t.slug === req.fabric);
  if (!format || !fabric) {
    return NextResponse.json({ error: "Ce format ou ce tissu n'est plus proposé : recharge la page et choisis-en un autre." }, { status: 409 });
  }

  const result = await sendCustomRequestEmails({ request: req, format, fabric, preview: findPreview(customization.previews, format.slug, fabric.slug) });
  // En développement, sans Resend, on fait comme si l'envoi avait réussi (l'email est décrit dans la console).
  if (result === "sent" || (result === "skipped" && process.env.NODE_ENV !== "production")) return NextResponse.json({ ok: true });

  const { contactEmail } = await getSettings();
  return NextResponse.json(
    { error: `L'envoi est momentanément indisponible. Tu peux m'écrire directement à ${contactEmail}.` },
    { status: result === "skipped" ? 503 : 502 },
  );
}

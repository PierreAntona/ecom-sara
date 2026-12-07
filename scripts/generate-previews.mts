/**
 * Génère par IA les aperçus « format + tissu » qui n'existent pas encore.
 *
 *   pnpm apercus --dry                       liste les associations sans aperçu
 *   pnpm apercus                             en génère 3 (--limit=N pour changer)
 *   pnpm apercus --format=<slug> --fabric=<slug>   une association précise
 *   pnpm apercus --replace ...               régénère un aperçu IA pas encore validé
 *
 * Chaque image est créée à partir de la photo du format et de l'échantillon du
 * tissu (contenu « Personnalisation » de l'admin), puis enregistrée dans
 * public/images/personnalisation/apercus/<fiche>/ avec une fiche dans
 * content/personnalisation/apercus/, DÉCOCHÉE : rien n'est visible sur le site
 * tant que l'aperçu n'a pas été regardé et validé dans l'admin (/keystatic).
 *
 * Fournisseur : API Images d'OpenAI (endpoint « edits », plusieurs images en
 * entrée). Variables (.env.local) : OPENAI_API_KEY, OPENAI_IMAGE_MODEL (défaut
 * gpt-image-1). Coût : quelques centimes par image, payés sur le compte OpenAI.
 * Lancé par Node directement (types retirés à la volée) : imports relatifs en .ts.
 */
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import sharp from "sharp";
import { parse, stringify } from "yaml";
import { siteConfig } from "../src/config/site.ts";
import { missingPreviews, previewPrompt } from "../src/lib/customization.ts";

const ROOT = process.cwd();
const CONTENT = path.join(ROOT, "content/personnalisation");
const IMAGES = path.join(ROOT, "public/images/personnalisation/apercus");
const PUBLIC_PATH = "/images/personnalisation/apercus/";

type Entry = { slug: string; data: Record<string, unknown> };
type Img = { src?: string; alt?: string };

const { values: args } = parseArgs({
  options: {
    dry: { type: "boolean", default: false },
    limit: { type: "string", default: "3" },
    format: { type: "string" },
    fabric: { type: "string" },
    replace: { type: "boolean", default: false },
  },
});

async function readEntries(dir: string): Promise<Entry[]> {
  if (!existsSync(dir)) return [];
  const files = (await readdir(dir)).filter((f) => f.endsWith(".yaml"));
  return Promise.all(files.map(async (f) => ({ slug: f.replace(/\.yaml$/, ""), data: parse(await readFile(path.join(dir, f), "utf8")) ?? {} })));
}

/** Image de public/ réduite (les modèles n'ont pas besoin de plus) et ré-encodée sans métadonnées. */
async function inputImage(src: string, name: string) {
  const buf = await sharp(path.join(ROOT, "public", decodeURI(src)))
    .rotate()
    .resize({ width: 1536, height: 1536, fit: "inside", withoutEnlargement: true })
    .png()
    .toBuffer();
  return new File([new Uint8Array(buf)], name, { type: "image/png" });
}

async function generate(prompt: string, formatImage: File, fabricImage: File): Promise<Buffer> {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY manquante (à mettre dans .env.local)");
  const body = new FormData();
  body.append("model", process.env.OPENAI_IMAGE_MODEL || "gpt-image-1");
  body.append("prompt", prompt);
  body.append("image[]", formatImage);
  body.append("image[]", fabricImage);
  body.append("size", "1024x1536");
  body.append("quality", "high");
  body.append("input_fidelity", "high");
  const res = await fetch("https://api.openai.com/v1/images/edits", { method: "POST", headers: { Authorization: `Bearer ${key}` }, body });
  const json = (await res.json().catch(() => null)) as { data?: { b64_json?: string }[]; error?: { message?: string } } | null;
  const b64 = json?.data?.[0]?.b64_json;
  if (!res.ok || !b64) throw new Error(`OpenAI ${res.status} : ${json?.error?.message ?? "réponse sans image"}`);
  return Buffer.from(b64, "base64");
}

async function main() {
  const [formatEntries, fabricEntries, previewEntries] = await Promise.all([
    readEntries(path.join(CONTENT, "formats")),
    readEntries(path.join(CONTENT, "tissus")),
    readEntries(path.join(CONTENT, "apercus")),
  ]);
  const formats = formatEntries.filter((e) => e.data.published !== false && (e.data.image as Img)?.src);
  const fabrics = fabricEntries.filter((e) => e.data.available !== false && (e.data.image as Img)?.src);
  const previews = previewEntries.map((e) => ({ ...e, format: String(e.data.format ?? ""), fabric: String(e.data.fabric ?? "") }));

  // Avec --replace, un aperçu IA non validé ne compte pas comme existant
  const replaceable = (p: (typeof previews)[number]) => args.replace && p.data.source === "ai" && p.data.published !== true;
  let todo = missingPreviews(
    formats.filter((f) => !args.format || f.slug === args.format),
    fabrics.filter((t) => !args.fabric || t.slug === args.fabric),
    previews.filter((p) => !replaceable(p)),
  );
  if ((args.format || args.fabric) && !todo.length) console.log("Rien à générer pour ce choix (aperçu déjà présent ? --replace pour refaire un aperçu IA non validé).");
  console.log(`${todo.length} association(s) sans aperçu.`);
  if (args.dry) {
    for (const t of todo) console.log(`  · ${t.format} + ${t.fabric}`);
    return;
  }
  todo = todo.slice(0, Math.max(0, Number(args.limit) || 0));
  if (!todo.length) return;
  await mkdir(IMAGES, { recursive: true });

  for (const { format: fSlug, fabric: tSlug } of todo) {
    const f = formats.find((x) => x.slug === fSlug)!.data;
    const t = fabrics.find((x) => x.slug === tSlug)!.data;
    const fTitle = String(f.title);
    const tTitle = String(t.title);
    process.stdout.write(`→ ${fTitle} + ${tTitle}… `);
    try {
      const prompt = previewPrompt(
        { title: fTitle, description: f.description as string | undefined, dimensions: f.dimensions as string | undefined },
        { title: tTitle, description: t.description as string | undefined },
        siteConfig.customization.aiPreviewStyle,
      );
      const raw = await generate(prompt, await inputImage((f.image as Img).src!, "format.png"), await inputImage((t.image as Img).src!, "tissu.png"));
      // 1024 × 1536 → 4:5 (cadrage de l'aperçu sur le site), JPEG sans métadonnées
      const jpg = await sharp(raw).resize(1024, 1280, { fit: "cover" }).jpeg({ quality: 85, mozjpeg: true }).toBuffer();

      // Une image par fiche, dans le dossier de la fiche (organisation attendue par l'admin).
      // Nom unique à chaque génération, sinon le cache resservirait l'ancienne image.
      const old = previews.find((p) => p.format === fSlug && p.fabric === tSlug && replaceable(p));
      const slug = old?.slug ?? `${fSlug}--${tSlug}`;
      const file = `${slug}/ia-${Date.now().toString(36)}.jpg`;
      await mkdir(path.join(IMAGES, slug), { recursive: true });
      await writeFile(path.join(IMAGES, file), jpg);
      const oldSrc = (old?.data.image as Img | undefined)?.src;
      if (oldSrc?.startsWith(PUBLIC_PATH)) await unlink(path.join(ROOT, "public", decodeURI(oldSrc))).catch(() => {});

      const entry = {
        title: `${fTitle} — ${tTitle}`,
        published: false,
        format: fSlug,
        fabric: tSlug,
        source: "ai",
        image: { src: `${PUBLIC_PATH}${file}`, alt: `Aperçu imaginé : ${fTitle.toLowerCase()} en tissu ${tTitle.toLowerCase()}` },
      };
      await writeFile(path.join(CONTENT, "apercus", `${slug}.yaml`), stringify(entry));
      console.log(`ok (${PUBLIC_PATH}${file})`);
    } catch (err) {
      console.log("échec");
      console.error(`  ${err instanceof Error ? err.message : err}`);
    }
  }
  console.log("\nÀ valider dans l'admin : Personnalisation → Aperçus (cocher « Validé, visible sur le site »).");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

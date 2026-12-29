import { clean, editAttr } from "@/sanity/lib/clean";
import { imageUrl, type ImageInput } from "@/sanity/lib/image";
import type { CaseCta, CaseImage, CaseLayout, CasePart, CaseResults, CaseSection, TitlePart } from "@/content/cases";
import type { CaseIntroData } from "./CaseIntro";
import type { CaseHeroData } from "./CaseHero";
import type { CaseData, CaseDoc } from "./caseTypes";

type SanityImage = ImageInput & {
  alt?: string | null;
  asset?: { metadata?: { dimensions?: { width?: number; height?: number } | null } | null } | null;
};

/** Image recadrée à sa taille dans la maquette 1920, servie en double densité quand l'original le permet. */
export function sized(image: SanityImage | null | undefined, w: number, h: number): string | null {
  const native = image?.asset?.metadata?.dimensions?.width ?? w;
  const k = Math.max(1, Math.min(2, native / w));
  return imageUrl(image, Math.round(w * k), Math.round(h * k));
}

/** En-tête depuis Sanity. Logo : celui de l'en-tête (forme libre) s'il existe, sinon celui de la carte, dans un disque. */
export function heroFromSanity(c: CaseData, doc: CaseDoc, layout: CaseLayout): CaseHeroData {
  const hero = c.detailHero;
  // Fond : celui de la page détail, sinon le fond flouté de la carte
  const own = !!hero?.background?.asset;
  const bg = own ? hero.background : c.background;
  const bgSrc = imageUrl(bg, 1920, 883);
  const free = hero?.logo?.asset ? hero.logo : undefined;
  const dims = free?.asset?.metadata?.dimensions;
  const w = Math.round(dims?.width ?? 200);
  const h = Math.round(dims?.height ?? 80);
  // Logo libre : PNG transparent découpé à 1:1 dans la maquette 1920, servi à sa taille native (sans recadrage)
  const freeSrc = free ? imageUrl(free, w) : null;
  const discSrc = free ? null : imageUrl(c.logo, 248, 248);
  return {
    name: c.clientName,
    nameLine2: hero?.nameLine2,
    subtitle: hero?.subtitle ?? [],
    intro: hero?.intro,
    highlights: (hero?.highlights?.length ? hero.highlights : c.highlights) ?? [],
    // Fond décoratif sous le texte : ignoré par les lecteurs d'écran
    background: bgSrc ? { src: bgSrc, alt: "", edit: editAttr(doc, own ? "detailHero.background" : "background") } : undefined,
    logo: freeSrc
      ? { src: freeSrc, alt: clean(free?.alt) ?? "", w, h, edit: editAttr(doc, "detailHero.logo") }
      : discSrc
        ? { src: discSrc, alt: clean(c.logo?.alt) ?? "", w: 123, h: 123, disc: true, edit: editAttr(doc, "logo") }
        : undefined,
    testimonial: layout.testimonial,
    layout: layout.hero,
  };
}

export function introFromSanity(intro: NonNullable<CaseData["detailIntro"]>, doc: CaseDoc, layout: CaseLayout): CaseIntroData {
  const size = layout.intro?.image ?? { w: 1325, h: 476 };
  const src = sized(intro.image, size.w, size.h);
  return {
    title: intro.title ?? [],
    text: intro.text,
    image: src ? { src, alt: clean(intro.image?.alt) ?? "", edit: editAttr(doc, "detailIntro.image") } : undefined,
    width: layout.intro?.width,
    imageGap: layout.intro?.imageGap,
  };
}

const RESULTS_BG = "/images/cases/case-results-bg.webp";
const CTA_BG = "/images/cases/case-cta-bg.webp";

export function resultsFromSanity(r: CaseData["results"], layout: CaseLayout): CaseResults | undefined {
  if (!r?.title?.length) return undefined;
  return {
    title: r.title,
    subtitle: r.subtitle,
    stats: (r.stats ?? []).map((s) => {
      const suffix = clean(s.suffix);
      return {
        value: s.value,
        prefix: s.approx ? "≈" : undefined,
        label: s.label,
        labelLine2: s.labelLine2,
        suffix: suffix === "+" || suffix === "%" ? suffix : undefined,
        text: s.text ?? "",
      };
    }),
    summary: r.summary,
    statement: r.statement,
    background: RESULTS_BG,
    ...layout.results,
  };
}

/** Ligne de titre : passages en turquoise entre ** **. */
const titleParts = (line: string): TitlePart[] =>
  line
    .split(/\*\*(.+?)\*\*/)
    .map((text, i) => ({ text, accent: i % 2 === 1 || undefined }))
    .filter((p) => p.text);

export function ctaFromSanity(c: CaseData["cta"], layout: CaseLayout): CaseCta | undefined {
  if (!c?.title?.length || !c.button?.label) return undefined;
  return {
    title: c.title.map(titleParts),
    subtitle: c.subtitle ?? [],
    text: c.text,
    button: { label: c.button.label, href: c.button.href || "#contact" },
    background: CTA_BG,
    ...layout.cta,
  };
}

type Section = NonNullable<CaseData["sections"]>[number];
type Part = NonNullable<Section["parts"]>[number];

/** Taille par défaut d'une image ajoutée dans le Studio sans réglage : largeur de la maquette, hauteur de l'original. */
function picture(p: { image?: SanityImage | null; video?: { url?: string | null } | null }, size: { w: number; h: number } | undefined, width: number): CaseImage | undefined {
  const d = p.image?.asset?.metadata?.dimensions;
  const w = size?.w ?? width;
  const h = size?.h ?? Math.round(d?.width && d.height ? (w * d.height) / d.width : w * 0.55);
  const src = sized(p.image, w, h);
  if (!src) return undefined;
  return { src, alt: clean(p.image?.alt) ?? "", w, h, video: clean(p.video?.url) ?? undefined };
}

const link = (l: { label?: string | null; href?: string | null } | null | undefined) =>
  l?.label ? { label: l.label, href: clean(l.href) ?? undefined } : undefined;

function partFromSanity(p: Part, layout: CaseLayout): CasePart | undefined {
  const l = layout.parts?.[clean(p._key)] ?? {};
  const gap = l.gap;
  switch (p._type) {
    case "caseText":
      return p.text ? { type: "text", gap, text: p.text, width: l.width, center: l.center } : undefined;
    case "caseBullets":
      return p.items?.length ? { type: "bullets", gap, items: p.items } : undefined;
    case "caseGrid":
      return {
        type: "grid",
        gap,
        blocks: (p.blocks ?? []).map((b) => ({ title: b.title ?? [], text: b.text ?? "" })),
        x: l.x ?? 700,
        width: l.width ?? 570,
        rowGap: l.rowGap ?? 80,
        textGap: l.textGap,
      };
    case "caseRow": {
      const image = picture(p, l.image, 630);
      return image
        ? { type: "row", gap, side: clean(p.side) === "left" ? "left" : "right", image, title: p.title ?? undefined, text: p.text ?? "", link: link(p.link), width: l.width }
        : undefined;
    }
    case "caseWide": {
      const image = picture(p, l.image, 1325);
      return image ? { type: "wide", gap, image, link: link(p.link) } : undefined;
    }
    case "caseCycle":
      return {
        type: "cycle",
        gap,
        center: p.center ?? [],
        note: p.note ?? "",
        steps: (p.steps ?? []).map((s) => ({ title: s.title ?? "", note: s.note ?? "" })),
      };
  }
}

export function sectionsFromSanity(sections: CaseData["sections"], layout: CaseLayout): CaseSection[] {
  return (sections ?? []).map((s) => ({
    title: s.title?.length ? s.title : undefined,
    subtitle: s.subtitle?.length ? s.subtitle : undefined,
    gap: layout.sections?.[clean(s._key)]?.gap,
    parts: (s.parts ?? []).flatMap((p) => partFromSanity(p, layout) ?? []),
  }));
}

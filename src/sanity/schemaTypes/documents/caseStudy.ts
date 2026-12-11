import { defineArrayMember, defineField, defineType } from "sanity";
import { countBetween, languageField } from "../fields";
import { signatureTitleField } from "../signatureTitle";
import { bodyField } from "./body";
import { BOLD_HINT, img, str, txt } from "./helpers";

type Field = ReturnType<typeof defineField>;
const inGroup = (group: string, fields: Field[]) => fields.map((f) => ({ ...f, group }));
const sig = signatureTitleField;
const OPTIONAL = true;

/** Page détail : tout est facultatif au niveau du document (les cas sans contenu détaillé restent publiables). */
const detailFields: Field[] = [
  defineField({
    name: "detailHero",
    title: "En-tête",
    description: "Le logo et le nom du client sont repris de l'onglet Carte. Sans points forts ici, ceux de la carte sont affichés.",
    type: "object",
    options: { collapsible: true, collapsed: false },
    fields: [
      img("background", "Image de fond", OPTIONAL),
      defineField({
        ...img("logo", "Logo de l’en-tête (forme libre)", OPTIONAL),
        description:
          "Facultatif. Logo détouré (PNG transparent) affiché tel quel, sans disque, à sa taille réelle à 1920 px de large. Sans lui, le logo de la carte est affiché dans un disque.",
      }),
      defineField({
        ...str("nameLine2", "Seconde ligne du nom", 30, OPTIONAL),
        description: "Facultatif. Ligne plus petite sous le nom du client (ex. « France »). 30 caractères maximum.",
      }),
      sig("subtitle", "Sous-titre", { maxLines: 3, maxChars: 60 }, OPTIONAL),
      txt("intro", "Introduction", BOLD_HINT, OPTIONAL),
      defineField({
        name: "highlights",
        title: "Points forts (page détail)",
        description: "Chiffres en turquoise sous l’introduction, 5 lignes maximum. Indépendants des points forts de la carte de l’accueil.",
        type: "array",
        of: [defineArrayMember({ type: "string" })],
        validation: (Rule) => Rule.max(5).error("Points forts : 5 lignes maximum."),
        hidden: ({ value }) => !value?.length,
      }),
    ],
  }),
  defineField({
    name: "detailIntro",
    title: "Introduction",
    type: "object",
    options: { collapsible: true, collapsed: false },
    fields: [
      sig("title", "Titre", { maxLines: 3, maxChars: 50 }, OPTIONAL),
      txt("text", "Texte", BOLD_HINT, OPTIONAL),
      img("image", "Grande image", OPTIONAL),
    ],
  }),
  defineField({
    name: "challenge",
    title: "Notre défi",
    type: "object",
    options: { collapsible: true, collapsed: false },
    fields: [
      defineField({ ...str("title", "Titre", 20, OPTIONAL), initialValue: "Notre défi" }),
      str("lead", "Accroche", 160, OPTIONAL),
      txt("text", "Texte", BOLD_HINT, OPTIONAL),
    ],
  }),
  defineField({
    name: "chapters",
    title: "Chapitres (mise en page Pranéo)",
    description: "0 à 5 chapitres : grand titre (facultatif), blocs de texte et image facultative. Pour un nouveau cas, utilisez « Chapitres » ci-dessous.",
    hidden: ({ value }) => !(value as unknown[] | undefined)?.length,
    type: "array",
    of: [
      defineArrayMember({
        type: "object",
        name: "caseChapter",
        title: "Chapitre",
        fields: [
          sig("title", "Grand titre", { maxLines: 3, maxChars: 30 }, OPTIONAL),
          defineField({
            name: "blocks",
            title: "Blocs de texte",
            description: "1 à 3 blocs.",
            type: "array",
            of: [
              defineArrayMember({
                type: "object",
                name: "caseBlock",
                title: "Bloc",
                fields: [
                  sig("title", "Titre du bloc", { maxLines: 3, maxChars: 40 }, OPTIONAL),
                  txt("text", "Texte", BOLD_HINT),
                ],
                preview: {
                  select: { title: "title", subtitle: "text" },
                  prepare: ({ title, subtitle }) => ({
                    title: Array.isArray(title) && title.length ? title.join(" ") : "(bloc sans titre)",
                    subtitle,
                  }),
                },
              }),
            ],
            validation: (Rule) => Rule.custom(countBetween(1, 3, "bloc")),
          }),
          img("image", "Image", OPTIONAL),
          defineField({
            name: "video",
            title: "Vidéo (facultatif)",
            description: "Fichier MP4, lu au clic. L’image sert alors de vignette.",
            type: "file",
            options: { accept: "video/mp4" },
          }),
          defineField({
            name: "imageSide",
            title: "Côté de l'image",
            description: "Image à droite : textes à gauche. Image à gauche : textes à droite, alignés à droite.",
            type: "string",
            options: {
              list: [
                { title: "Gauche", value: "left" },
                { title: "Droite", value: "right" },
              ],
              layout: "radio",
            },
            initialValue: "right",
          }),
          defineField({
            name: "textWidth",
            title: "Largeur des blocs de texte",
            description: "Facultatif. En pixels pour un écran de 1920 px de large (570 par défaut), pour caler les retours à la ligne sur la maquette.",
            type: "number",
            validation: (Rule) => Rule.min(400).max(800).integer(),
          }),
        ],
        preview: {
          select: { title: "title", media: "image" },
          prepare: ({ title, media }) => ({
            title: Array.isArray(title) && title.length ? title.join(" ") : "(chapitre sans grand titre)",
            media,
          }),
        },
      }),
    ],
    validation: (Rule) => Rule.custom(countBetween(0, 5, "chapitre")),
  }),
  defineField({
    name: "sections",
    title: "Chapitres",
    description: "Grand titre facultatif, puis textes, listes, blocs, images… dans l’ordre de la page.",
    type: "array",
    of: [defineArrayMember({ type: "caseSection" })],
  }),
  defineField({ name: "results", title: "Résultats", description: "Bande sombre sous l’en-tête.", type: "caseResults" }),
  defineField({ name: "cta", title: "Appel à l’action final", type: "caseCta" }),
];

/** Champs de l'ancienne carte d'accueil : masqués quand ils sont vides (plus affichés sur le site). */
const legacy = (f: Field): Field => ({ ...f, hidden: ({ value }: { value?: unknown }) => !value || (Array.isArray(value) && !value.length) }) as Field;
const loose = (f: Field): Field => legacy({ ...f, validation: undefined } as Field);

export const EXPERTISE_KEYS = [
  { title: "Conseil", value: "conseil" },
  { title: "Développement commercial", value: "commercial" },
  { title: "Branding et contenu", value: "branding" },
  { title: "Digital Experience", value: "digital" },
  { title: "Acquisition et performance", value: "acquisition" },
  { title: "Cybersécurité", value: "cybersecurite" },
];

const cardFields: Field[] = [
  str("title", "Titre"),
  defineField({
    name: "slug",
    title: "Adresse (slug)",
    type: "slug",
    options: { source: "title", maxLength: 96 },
    validation: (Rule) => Rule.required(),
  }),
  str("clientName", "Nom du client"),
  defineField({ ...str("shortName", "Nom court", 30, OPTIONAL), description: "Facultatif. Affiché dans « Projet précédent / suivant » quand il diffère du nom." }),
  str("sector", "Secteur", 60),
  txt("cardSubtitle", "Accroche de la carte", "Un retour à la ligne dans le champ = un retour à la ligne à l’écran."),
  defineField({
    name: "figure",
    title: "Chiffre clé de la carte",
    type: "object",
    fields: [
      str("value", "Valeur (ex. 700, ≈30, RDV, En cours)", 12),
      defineField({
        name: "suffix",
        title: "Signe dessiné après la valeur",
        type: "string",
        options: { list: [{ title: "+", value: "+" }, { title: "°", value: "°" }], layout: "radio" },
      }),
      str("text", "Texte", 120),
    ],
  }),
  defineField({
    name: "tags",
    title: "Pastilles",
    description: "Affichées sur la carte et dans l’en-tête de la page. L’expertise rattache la pastille au filtre de la page Cas clients.",
    type: "array",
    of: [
      defineArrayMember({
        type: "object",
        name: "caseTag",
        title: "Pastille",
        fields: [
          str("label", "Texte", 40),
          defineField({ name: "expertise", title: "Expertise (filtre)", type: "string", options: { list: EXPERTISE_KEYS } }),
        ],
        preview: { select: { title: "label", subtitle: "expertise" } },
      }),
    ],
  }),
  defineField({
    name: "hidden",
    title: "Masquer du site",
    description: "Retire le cas de partout (accueil, Cas clients, expertises, précédent / suivant) ; sa page renvoie une 404. Décocher pour le réafficher.",
    type: "boolean",
    initialValue: false,
  }),
  defineField({
    name: "soon",
    title: "Projet en cours",
    description: "Carte visible avec « Bientôt disponible », sans lien, et absente des projets précédent / suivant.",
    type: "boolean",
    initialValue: false,
  }),
  defineField({ ...img("cardImage", "Photo de la carte"), description: "Format 780 × 500 (page Cas clients et pages Expertises)." }),
  defineField({ ...img("navImage", "Portrait « projet précédent / suivant »"), description: "Format 280 × 386, affiché au survol en bas des autres cas." }),
  defineField({ ...img("homeImage", "Photo sur l’accueil", OPTIONAL), description: "Facultatif. Pour les cas choisis dans la section Cas clients de l’accueil." }),
  defineField({ ...img("homeLogo", "Logo sur l’accueil (PNG blanc détouré)", OPTIONAL), description: "Facultatif. Pour les cas choisis dans la section Cas clients de l’accueil." }),
  defineField({ name: "seo", title: "SEO", type: "seo" }),
  ...[
    defineField({
      name: "keyFigures",
      title: "Chiffres clés (ancienne carte)",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "keyFigure",
          fields: [str("result", "Résultat"), str("detail", "Détail")],
          preview: { select: { title: "result", subtitle: "detail" } },
        }),
      ],
    }),
    img("image", "Photo (ancienne carte)", OPTIONAL),
    str("tag", "Étiquette (ancienne carte)", undefined, OPTIONAL),
    str("question", "Question (ancienne carte)", undefined, OPTIONAL),
    img("background", "Fond flouté (ancienne carte)", OPTIONAL),
    img("logo", "Logo en disque (ancienne carte)", OPTIONAL),
    defineField({ name: "logoSize", title: "Taille du logo (ancienne carte)", type: "number" }),
    defineField({ name: "highlights", title: "Points forts (ancienne carte)", type: "array", of: [defineArrayMember({ type: "string" })] }),
    bodyField,
  ].map(loose),
];

export const caseStudy = defineType({
  name: "caseStudy",
  title: "Cas client",
  type: "document",
  groups: [
    { name: "carte", title: "Carte", default: true },
    { name: "detail", title: "Page détail" },
  ],
  fields: [languageField, ...inGroup("carte", cardFields), ...inGroup("detail", detailFields)],
  preview: { select: { title: "clientName", subtitle: "sector", media: "cardImage" } },
});

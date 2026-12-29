/**
 * Sections de fin de page détail cas client (résultats, appel à l'action, projets voisins).
 * Contenu statique provisoire, indexé par slug : ces sections passeront dans Sanity plus tard.
 * Les textes acceptent le gras entre ** ** et les retours à la ligne (\n).
 */
export type CaseStat = {
  /** Valeur affichée (compteur animé de 0 à cette valeur) ; absente : suffixe, libellé ou texte seul. */
  value?: number;
  /** Signe avant la valeur. */
  prefix?: "≈";
  /** Chiffre écrit en toutes lettres (« 1 lead »), avec sa seconde ligne plus petite (« sur 2 »). */
  label?: string;
  labelLine2?: string;
  /** « + » (dessiné en traits fins) ou « % » (même police, précédé d'une espace insécable). */
  suffix?: "+" | "%";
  /** Première ligne en gras (**…**), suite en normal ; \n force le retour à la ligne. */
  text: string;
};

export type CaseResults = {
  /** Une ligne par entrée (titre en très grand). */
  title: string[];
  /** Ligne plus petite sous le titre (« Après six mois de campagne »). */
  subtitle?: string;
  /** 1 à 3 chiffres. Un seul chiffre : chiffre et texte côte à côte. */
  stats: CaseStat[];
  /** Taille des chiffres en px à 1920 (128 par défaut). */
  statSize?: number;
  /** Largeur de la barre turquoise en px à 1920 (673 par défaut). */
  barWidth?: number;
  /** Texte en gras sous les chiffres ; \n force le retour à la ligne. */
  summary?: string;
  /** Phrase turquoise à la place des chiffres (maquette AIR DDM). */
  statement?: string;
  /**
   * Mise en place libre (px à 1920, depuis le haut de la section), pour les maquettes qui s'écartent du calage
   * par défaut en bas (Pranéo, Carpigiani).
   */
  place?: {
    height: number;
    /** Taille et interligne du titre. */
    titleSize?: number;
    titleLine?: number;
    title: number;
    bar: number;
    /** Haut des chiffres (ou de la phrase), bord gauche de la colonne, et largeur des deux premières colonnes. */
    side: number;
    left?: number;
    cols?: [number, number];
    summary?: number;
    /** Décalage des textes sous les chiffres. */
    textShift?: number;
  };
  /** Fond texturé (public/), calé en haut sur toute la largeur. */
  background?: string;
};

/** Morceau d'une ligne de titre ; `accent` : en turquoise. */
export type TitlePart = { text: string; accent?: boolean };

export type CaseCta = {
  /** Lignes du titre, chacune faite de morceaux. */
  title: TitlePart[][];
  /** Sous-titre en gras, une entrée par ligne (entrée vide : ligne sautée). */
  subtitle: string[];
  /** Barre turquoise sous le sous-titre (maquette Pranéo). */
  bar?: boolean;
  /** Ligne de texte avant le bouton (maquette Pranéo). */
  text?: string;
  button: { label: string; href: string };
  /** Haut du titre (183,5 par défaut) et écart titre → sous-titre (51,5), sans barre ni texte (px à 1920). */
  titleTop?: number;
  subtitleGap?: number;
  /** Fond texturé (public/), calé en haut sur toute la largeur. */
  background?: string;
};

export type CaseNavItem = {
  label: string;
  name: string;
  href: string;
  /** Portrait 280 × 386 affiché au survol (public/). */
  image: string;
};

/**
 * Espacements d'un chapitre de la partie claire (px à 1920), quand la maquette s'écarte des valeurs par défaut
 * (calées sur Pranéo : avant 148/156, titre → colonnes 67, image 70 ou 28 si à gauche, entre blocs 75).
 */
export type ChapterLayout = {
  /** Avant le chapitre. */
  gap?: number;
  /** Entre le grand titre et les colonnes (ou entre le haut du chapitre et les colonnes s'il n'a pas de titre). */
  colsGap?: number;
  /** Au-dessus de l'image, depuis le haut des colonnes. */
  imageGap?: number;
  /** Entre deux blocs. */
  blockGap?: number;
  /** Largeur de chaque bloc (même ordre que dans Sanity), quand deux blocs demandent des largeurs différentes. */
  blockWidths?: (number | undefined)[];
  /** Taille de l'image à 1920. */
  imageSize?: { w: number; h: number };
};

/**
 * Image avec ses dimensions dans la maquette 1920.
 * `video` : fichier lu au clic ; l'image devient sa vignette, et `alt` décrit la vidéo.
 */
export type CaseImage = {
  src: string;
  alt: string;
  w: number;
  h: number;
  video?: string;
};

/** Lien souligné. Sans adresse : affiché mais pas encore cliquable (URL à fournir). */
export type CaseLink = { label: string; href?: string };

export type CaseBlock = { title: string[]; text: string };

/** Élément d'un chapitre libre. `gap` : espace au-dessus (px à 1920). */
export type CasePart = { gap?: number } & (
  | { type: "text"; text: string; width?: number; center?: boolean }
  | { type: "bullets"; items: string[] }
  /** Blocs sur deux colonnes ; `x` : début de la seconde colonne (px, depuis la première). */
  | {
      type: "grid";
      blocks: CaseBlock[];
      x: number;
      width: number;
      rowGap: number;
      textGap?: number;
    }
  /** Image d'un côté, texte centré en hauteur de l'autre. `width` : largeur du texte. */
  | {
      type: "row";
      side: "left" | "right";
      image: CaseImage;
      title?: string[];
      text: string;
      link?: CaseLink;
      width?: number;
    }
  | { type: "wide"; image: CaseImage; link?: CaseLink }
  | {
      type: "cycle";
      center: string[];
      note: string;
      steps: { title: string; note: string }[];
    }
);

/** Chapitre d'un cas rédigé dans le code : très grand titre facultatif, puis des éléments libres. */
export type CaseSection = {
  title?: string[];
  /** Lignes suivantes, plus petites. */
  subtitle?: string[];
  gap?: number;
  parts: CasePart[];
};

export type Testimonial = { text: string; author: string; role: string };

export type HeroLayout = {
  /** Hauteur du bloc logo + nom + sous-titre (380 par défaut) et écarts qui en dépendent. */
  headHeight?: number;
  subtitleGap?: number;
  introGap?: number;
  introWidth?: number;
  /** Entre le logo et le nom (45 par défaut), et au-dessus du bloc (186 par défaut). */
  logoGap?: number;
  top?: number;
  /** Sous les pastilles (64 par défaut). */
  bottom?: number;
};

export type ChallengeLayout = { width?: number; leadWidth?: number; gap?: number; textGap?: number };

/** Réglages d'un élément de chapitre (clé `_key` de Sanity) : écart au-dessus, largeurs, taille d'image. */
export type PartLayout = {
  gap?: number;
  width?: number;
  center?: boolean;
  x?: number;
  rowGap?: number;
  textGap?: number;
  image?: { w: number; h: number };
};

/**
 * Réglages au pixel près d'un cas (px à 1920), calés sur ses maquettes. Le contenu est dans Sanity ; un élément
 * ajouté dans le Studio sans réglage ici prend les valeurs par défaut.
 */
export type CaseLayout = {
  hero?: HeroLayout;
  /** Témoignage du client, sans guillemets (icône ajoutée), dans la moitié gauche de l'en-tête (à passer dans Sanity après validation). */
  testimonial?: Testimonial;
  /** Écart avant les pastilles d'expertises de l'en-tête (45 par défaut). */
  tagsGap?: number;
  /** Espace sous le dernier chapitre (172 par défaut). */
  endGap?: number;
  results?: Pick<CaseResults, "statSize" | "barWidth" | "place" | "background">;
  cta?: Pick<CaseCta, "titleTop" | "subtitleGap" | "background" | "bar">;
  intro?: { width?: number; imageGap?: number; image?: { w: number; h: number } };
  challenge?: ChallengeLayout;
  /** Chapitres « mise en page Pranéo », dans l'ordre. */
  chapters?: (ChapterLayout | undefined)[];
  /** Chapitres et éléments, par clé Sanity. */
  sections?: Record<string, { gap?: number }>;
  parts?: Record<string, PartLayout>;
  /** Largeur du logo sur l'accueil (px de la maquette). */
  home?: { logoWidth?: number };
};

// Complete provenance, byte counts and crop guidance live in design/assets/asset-manifest.json.
const interior = [1448, 1086];
const portrait = [1122, 1402];
const brush = [1100, 733];

const photos = {
  hero: {
    dimensions: interior, focal: [60, 55],
    it: "Cabina in travertino con lettino, lampada a cupola e vaso di rami davanti all’arco.",
    en: "Travertine treatment room with a massage bed, dome lamp and branches beside an arch.",
  },
  venezia: {
    dimensions: interior, focal: [62, 55],
    it: "Salotto di Porta Venezia con divano avorio, tavolino in pietra e finestre sulla strada.",
    en: "Porta Venezia lounge with an ivory sofa, stone table and street-facing windows.",
  },
  facial: {
    dimensions: portrait, focal: [48, 48],
    it: "Una specialista stende una maschera sulla guancia con un pennello piatto.",
    en: "A specialist applies a face mask to a cheek with a flat brush.",
  },
  massage: {
    dimensions: portrait, focal: [55, 49],
    it: "Pietre scure sul dorso durante un massaggio con olio caldo.",
    en: "Dark stones on a client’s back during a warm oil massage.",
  },
  hair: {
    dimensions: portrait, focal: [50, 47],
    it: "Una spazzola modella le onde dei capelli castani accanto al profilo della cliente.",
    en: "A stylist brushes long chestnut waves beside the client’s profile.",
  },
  nails: {
    dimensions: portrait, focal: [48, 51],
    it: "La professionista lima un’unghia naturale sulla mano appoggiata al lino.",
    en: "A manicurist files a natural nail on a hand resting on linen.",
  },
  specialist: {
    dimensions: portrait, focal: [50, 22],
    it: "Sofia Bianchi in divisa verde nell’atelier di Brera.",
    en: "Sofia Bianchi in her green uniform at the Brera atelier.",
  },
  product: {
    dimensions: portrait, focal: [49, 55],
    it: "Flaconi, siero e crema su lastre di travertino in luce radente.",
    en: "Bottles, serum and cream on travertine slabs in raking sunlight.",
  },
  gift: {
    dimensions: portrait, focal: [51, 54],
    it: "Cofanetto verde con nastro champagne accanto a una carta regalo.",
    en: "Forest green gift box with a champagne ribbon beside a gift card.",
  },
  lifestyle: {
    dimensions: portrait, focal: [43, 41],
    it: "Una cliente in accappatoio tiene una tazza di tisana accanto a un ulivo.",
    en: "A client in a robe holds a cup of herbal tea beside an olive tree.",
  },
  body: {
    dimensions: brush, focal: [48, 52],
    it: "Una spazzola di legno sfiora l’avambraccio poggiato sul lino.",
    en: "A wooden body brush passes over a forearm resting on linen.",
  },
};

function escapeAttribute(value) {
  return String(value).replace(/[&"<>]/g, char =>
    ({ "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;" })[char]);
}

/** Render a responsive local photograph. Focal points may be tuned in CSS with --crop-x/y. */
export function picture(id, lang = "it", options = {}) {
  const key = id === "wellness" ? "lifestyle" : id;
  if (!Object.hasOwn(photos, key)) throw new RangeError("Unknown photograph: " + id);

  const { dimensions: [width, height], focal, it, en } = photos[key];
  const { priority = false, decorative = false, className = "", sizes } = options;
  const alt = decorative ? "" : (lang.startsWith("en") ? en : it);
  const base = "public/editorial/" + key;
  const original = key === "body" ? "public/images/body.webp" : base + ".webp";
  const widths = key === "specialist" ? [96, 240, 560] : [160, 480, 800];
  const candidates = widths.map(w => base + "-" + w + ".webp " + w + "w");
  candidates.push(original + " " + width + "w");
  const defaultSizes = priority ? "100vw" : "auto, (max-width: 700px) 90vw, 33vw";
  return [
    '<img src="' + original + '" srcset="' + candidates.join(", ") + '"',
    ' sizes="' + escapeAttribute(sizes || defaultSizes) + '"',
    ' width="' + width + '" height="' + height + '"',
    ' alt="' + escapeAttribute(alt) + '"',
    className ? ' class="' + escapeAttribute(className) + '"' : "",
    ' style="object-position:var(--crop-x,' + focal[0] + '%) var(--crop-y,' + focal[1] + '%)"',
    priority ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"',
    ' decoding="async">',
  ].join("");
}

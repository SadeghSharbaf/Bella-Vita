// The menu is product content and includes its English catalogue translation.
export const categories = [
  "facial",
  "massage",
  "hair",
  "body",
  "nails",
  "wellness",
];
const menu = [
  ["facial", "Rituale Viso Luminosità", "Radiance Facial Ritual", 50, 8500],
  ["massage", "Massaggio Pietre Calde", "Hot Stone Massage", 60, 9500],
  ["hair", "Piega Signature", "Signature Blow-dry", 45, 5500],
  ["body", "Scrub al Sale Marino", "Sea Salt Body Scrub", 40, 6500],
  ["nails", "Manicure Essenziale", "Essential Manicure", 35, 4000],
  ["wellness", "Rituale del Vapore", "Steam Ritual", 45, 7000],
  ["facial", "Detersione Delicata", "Gentle Cleansing", 35, 5500],
  ["facial", "Carezza Idratante", "Hydrating Touch", 55, 9000],
  ["facial", "Rituale Contorno Occhi", "Eye Contour Ritual", 30, 5000],
  ["massage", "Massaggio al Bergamotto", "Bergamot Massage", 50, 8000],
  ["massage", "Massaggio Rilassante", "Relaxing Massage", 75, 11500],
  ["massage", "Distensione Schiena", "Back Relaxation", 30, 5500],
  ["hair", "Taglio Sartoriale", "Tailored Haircut", 60, 9000],
  ["hair", "Riflessi di Luce", "Soft Highlights", 90, 13500],
  ["hair", "Impacco Nutriente", "Nourishing Hair Mask", 30, 4500],
  ["body", "Avvolgimento al Tè", "Tea Body Wrap", 50, 8000],
  ["body", "Rituale al Burro di Karité", "Shea Butter Ritual", 45, 7500],
  ["body", "Esfoliazione alla Seta", "Silk Exfoliation", 40, 6500],
  ["nails", "Pedicure alla Menta", "Mint Pedicure", 45, 6000],
  ["nails", "Smalto Naturale", "Natural Polish", 25, 3000],
  ["nails", "Rituale Mani di Seta", "Silken Hands Ritual", 40, 5000],
  ["wellness", "Pausa in Hammam", "Hammam Retreat", 60, 9500],
  ["wellness", "Bagno Aromatico", "Aromatic Bath", 40, 6500],
  ["wellness", "Rituale della Quiete", "Stillness Ritual", 80, 12500],
];
// Use local still lifes or atelier interiors while technique-specific photographs are pending.
const treatmentPhoto = {
  s7: "product",
  s8: "product",
  s9: "hero",
  s19: "venezia",
  s21: "venezia",
};
export const treatments = menu.map(([cat, it, en, duration, cents], i) => ({
  id: "s" + (i + 1),
  photo: treatmentPhoto["s" + (i + 1)] ?? cat,
  cat,
  it,
  en,
  duration,
  cents,
}));
export const descriptions = {
  facial: [
    [
      "Un rituale dedicato alla luce del viso. Detersione delicata, gesti lenti e un massaggio con oli leggeri accompagnano la pelle verso una sensazione di morbidezza.",
      "A ritual dedicated to luminous skin. Gentle cleansing, slow movements and a light facial oil leave skin feeling soft.",
    ],
    ["Pelle morbida", "Soft skin"],
    ["Luminosità naturale", "Natural radiance"],
    ["Un momento di calma", "A moment of calm"],
  ],
  massage: [
    [
      "Una sequenza di movimenti avvolgenti, con olio tiepido e pressioni personalizzate. Il ritmo lento invita a una pausa profonda.",
      "Flowing movements with warm oil and pressure tailored to you. A slow rhythm invites deep rest.",
    ],
    ["Pressione su misura", "Tailored pressure"],
    ["Oli aromatici", "Aromatic oils"],
    ["Relax profondo", "Deep relaxation"],
  ],
  hair: [
    [
      "Una consulenza sullo stile, seguita da una cura attenta di radici e lunghezze. La rifinitura valorizza il movimento naturale dei capelli.",
      "A style consultation followed by care from root to tip. The finishing touches enhance your hair’s natural movement.",
    ],
    ["Stile personale", "Personal style"],
    ["Cura delle lunghezze", "Root-to-tip care"],
    ["Finitura luminosa", "Luminous finish"],
  ],
  body: [
    [
      "Un gesto di cura per tutto il corpo con texture naturali, panni tiepidi e applicazioni lente.",
      "A full-body ritual with natural textures, warm cloths and slow application.",
    ],
    ["Texture naturali", "Natural textures"],
    ["Pelle levigata", "Smooth skin"],
    ["Cura su misura", "Tailored care"],
  ],
  nails: [
    [
      "Un rituale di precisione, dalla preparazione alla finitura, con un massaggio delicato e una scelta di tonalità naturali.",
      "A meticulous ritual from preparation to finish, with gentle massage and a choice of natural tones.",
    ],
    ["Forma armoniosa", "Balanced shape"],
    ["Finitura curata", "Polished finish"],
    ["Idratazione", "Hydration"],
  ],
  wellness: [
    [
      "Calore, profumi botanici e silenzio si incontrano in un percorso privato pensato per rallentare.",
      "Warmth, botanical aromas and stillness come together in a private ritual designed to slow the pace.",
    ],
    ["Tempo per sé", "Time for yourself"],
    ["Profumi botanici", "Botanical aromas"],
    ["Ambiente privato", "Private setting"],
  ],
};
export const branches = ["Milano Brera", "Milano Porta Venezia"];
export const staff = [
  ["Sofia Bianchi", 0, ["facial", "nails", "body"]],
  ["Luca Moretti", 0, ["massage", "wellness"]],
  ["Chiara Ferrari", 0, ["hair", "nails"]],
  ["Elena Conti", 0, ["body", "massage", "facial"]],
  ["Martina Romano", 1, ["facial", "body"]],
  ["Andrea Villa", 1, ["massage", "wellness"]],
  ["Alice Greco", 1, ["hair", "nails"]],
  ["Livia Riva", 1, ["wellness", "body", "nails"]],
].map(([name, branch, cats], i) => ({ id: i, name, branch, cats }));
export const getService = (id) => treatments.find((s) => s.id === id);
export const specialists = (s, b) =>
  staff.filter((p) => p.branch === b && p.cats.includes(s.cat));

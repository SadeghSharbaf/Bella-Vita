import { picture } from "./photographs.js";
import { esc } from "./ui.js";

// Keys are stable catalogue employee IDs. A null value reserves the association
// without making a network request for an undelivered portrait.
export const employeePortraits = Object.freeze({
  0: "specialist", // Sofia Bianchi
  1: null, // Luca Moretti
  2: null, // Chiara Ferrari
  3: null, // Elena Conti
  4: null, // Martina Romano
  5: null, // Andrea Villa
  6: null, // Alice Greco
  7: null, // Livia Riva
});

export function portraitAsset(employeeId) {
  return Object.hasOwn(employeePortraits, employeeId) ? employeePortraits[employeeId] : null;
}

export function renderPortrait(person, lang, { sizes = "64px", decorative = true, className = "specialist-photo" } = {}) {
  const asset = portraitAsset(person.id);
  if (asset) return picture(asset, lang, { sizes, decorative, className });
  const initials = person.name.split(/\s+/).slice(0, 2).map(s => s[0]).join("");
  const label = esc(person.name + (lang === "en" ? " · Portrait unavailable" : " · Ritratto non disponibile"));
  const accessible = decorative ? 'aria-hidden="true"' : `role="img" aria-label="${label}"`;
  return `<span class="avatar bv-initials ${esc(className)}" ${accessible} title="${label}">${esc(initials)}</span>`;
}

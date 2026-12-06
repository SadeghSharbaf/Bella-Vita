const paths = {
  home: '<path d="m3 10 9-7 9 7v10H15v-7H9v7H3z"/>',
  flower:
    '<path d="M12 12c-6-2-6-8-3-9 2-1 4 2 4 5 1-4 4-6 6-4 3 3-1 7-5 8 4 0 8 2 6 6-2 3-6 0-8-3-1 4-3 7-6 5-3-2-1-6 3-8-4 0-7-2-6-5 2-3 6 0 9 5Z"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18m-13 4h3"/>',
  crown: '<path d="m3 6 5 4 4-6 4 6 5-4-2 11H5zM6 20h12"/>',
  heart:
    '<path d="M20.5 5.5a5 5 0 0 0-8.5 2 5 5 0 0 0-8.5-2c-4.2 4.7 2.2 10.1 8.5 15 6.3-4.9 12.7-10.3 8.5-15Z"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.4"/>',
  bell: '<path d="M4 17h16l-2-3v-4a6 6 0 1 0-12 0v4zM10 20c1 2 3 2 4 0"/>',
  chev: '<path d="m8 10 4 4 4-4"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  back: '<path d="m15 6-6 6 6 6"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 6v6l4 2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-8 16-8 16 0"/>',
  leaf: '<path d="M4 19C1 7 11 4 21 3c0 12-6 18-14 15m-4 3L16 8"/>',
  face: '<path d="M6 7c0-5 12-6 13 0 0 4-2 7-5 10l-2 3-3-1m6-10 3 3-3 1m-5-5 2 1"/>',
  massage:
    '<path d="M3 17c0-3 18-3 18 0s-18 4-18 0Zm3-6c0-3 12-4 12 0s-12 3-12 0Zm4-6c0-2 7-3 7 0s-7 3-7 0Z"/>',
  hair: '<circle cx="6" cy="17" r="3"/><circle cx="17" cy="17" r="3"/><path d="m8 15 10-12M15 15 5 3"/>',
  nails:
    '<path d="M7 20c-1-5-2-9-1-11 1-1 2 0 3 3V5c0-2 3-2 3 0v5-7c0-2 3-2 3 0v7-5c0-2 3-2 3 0v6-3c0-2 3-2 3 0l-1 8-3 5"/>',
  body: '<path d="M8 3c0 4-4 4-3 8l3 4-1 6m9-18c0 4 4 4 3 8l-3 4 1 6M10 13q2 2 4 0"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  chart: '<path d="M3 3v17h18M7 16v-4m5 4V8m5 8v-6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
  layers: '<path d="m3 8 9-5 9 5-9 5-9-5Zm0 5 9 5 9-5M3 17l9 5 9-5"/>',
  close: '<path d="m5 5 14 14m0-14L5 19"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  settings:
    '<path d="M4 6h12m3 0h2M4 12h3m4 0h10M4 18h10m3 0h4"/><circle cx="17" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="15" cy="18" r="2"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13m0-13C3 9 5 1 9 4l3 4c7-8 10 1 0 0Z"/>',
  star: '<path d="m12 2 2.2 6.7L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.3Z"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6"/>',
  wallet:
    '<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M15 10h6v5h-6z"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  logout: '<path d="M10 4H4v16h6m-2-8h13m-5-5 5 5-5 5"/>',
  team: '<circle cx="9" cy="8" r="3"/><path d="M2 20c0-8 14-8 14 0M16 5c5 0 5 6 0 6m1 3c4 0 5 3 5 5"/>',
};
export function icon(name, size = 20) {
  return (
    '<svg class="icon" aria-hidden="true" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">' +
    (paths[name] || paths.leaf) +
    "</svg>"
  );
}
export const branchArt =
  '<svg class="branch-art" aria-hidden="true" viewBox="0 0 180 170" fill="none" stroke="currentColor" stroke-width=".9"><path d="M42 180Q90 130 127 4M72 141Q36 123 31 73m48 55q40-4 76-50M95 97Q69 78 71 41m31 38q34-9 54-45M111 59q-18-19-9-46M85 114Q51 96 53 60M120 32q17-2 24-29"/><path d="M31 73q22 15 22 42-19-11-22-42Zm24 48q-21-1-36-24 23 5 36 24Zm17-80q16 15 12 37-15-9-12-37Zm29-28q15 15 10 42-16-16-10-42Zm55 21q-4 27-35 36 12-22 35-36Zm-2 45q-9 31-37 34 8-23 37-34Zm-14 33q-16 29-48 24 21-18 48-24Zm-87-52q22 14 18 35-15-8-18-35Zm90-57q2 16-20 27 3-18 20-27Z"/></svg>';

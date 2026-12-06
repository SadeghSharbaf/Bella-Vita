"""Build the approval sheets from unmodified Chromium viewport captures.

Run via visual-qa.mjs, or pass its output folder to regenerate just the sheets.
Pillow is a development tool. The web preview has no Python dependency.
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

root = Path(sys.argv[1])
paper = "#f8f5ef"
ink = "#20251f"
muted = "#455644"


def typeface(size, bold=False):
    family = "segoeuib.ttf" if bold else "segoeui.ttf"
    fallback = "DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"
    for candidate in (Path("C:/Windows/Fonts", family), fallback):
        try:
            return ImageFont.truetype(str(candidate), size)
        except OSError:
            continue
    return ImageFont.load_default(size=size)


def sheet(name, title, rows):
    """Rows specify image cells and a shared height; every screenshot keeps its aspect."""
    width = 1680
    margin, gutter = 48, 24
    label_height = 54
    height = 114 + sum(h + label_height + gutter for h, entries in rows) + 32
    canvas = Image.new("RGB", (width, height), paper)
    draw = ImageDraw.Draw(canvas)
    draw.text((margin, 26), "BELLA VITA   /   MILANO", fill=muted, font=typeface(16, True))
    draw.text((margin, 53), title, fill=ink, font=typeface(34))
    y = 114
    for image_height, entries in rows:
        cell_width = (width - 2 * margin - (len(entries) - 1) * gutter) // len(entries)
        for i, (filename, label) in enumerate(entries):
            with Image.open(root / filename) as screenshot:
                thumb = ImageOps.contain(screenshot.convert("RGB"), (cell_width, image_height),
                                         method=Image.Resampling.LANCZOS)
            x = margin + i * (cell_width + gutter)
            left = x + (cell_width - thumb.width) // 2
            canvas.paste(thumb, (left, y))
            draw.rectangle((left - 1, y - 1, left + thumb.width, y + thumb.height),
                           outline="#c8c0b1", width=1)
            draw.text((x + cell_width // 2, y + image_height + 12), label, fill=ink,
                      anchor="mt", font=typeface(20))
        y += image_height + label_height + gutter
    canvas.save(root / name, "WEBP", quality=91, method=5)


def entries(*items):
    return [(stem + ".webp", label) for stem, label in items]


sheet("mobile-overview.webp", "Esperienza cliente · revisione finale", [
    (656, entries(("home-mobile", "Home"), ("treatments-mobile", "Scoperta"),
                  ("treatment-details-mobile", "Dettaglio"), ("specialist-selection-mobile", "Scelta specialista"))),
    (656, entries(("specialist-profile-mobile", "Profilo"), ("booking-calendar-mobile", "Data e ora"),
                  ("booking-summary-mobile", "Riepilogo"), ("booking-confirmation-mobile", "Conferma"))),
    (656, entries(("appointments-mobile", "Appuntamenti"), ("membership-mobile", "Club"),
                  ("membership-card-mobile", "Tessera"), ("dark-theme-mobile", "Tema scuro · EN"))),
])

sheet("desktop-overview.webp", "La maison e la reception", [
    (475, entries(("layouts/customer-desktop", "Home cliente"), ("dashboard-desktop", "Reception"))),
    (475, entries(("staff-calendar-desktop", "Agenda del team"), ("customer-management-desktop", "Scheda cliente"))),
])

previous = "../phase-01-2/"
sheet("before-after-review.webp", "Confronto · fase 01.2 e fase 01.3", [
    (596, entries((previous + "home-mobile", "01.2 · Home"), ("home-mobile", "01.3 · Home"),
                  (previous + "booking-specialist-mobile", "01.2 · Specialisti"), ("specialist-selection-mobile", "01.3 · Specialisti"))),
    (596, entries((previous + "booking-calendar-mobile", "01.2 · Scelta orario"), ("booking-calendar-mobile", "01.3 · Scelta orario"),
                  (previous + "appointments-mobile", "01.2 · Appuntamenti"), ("appointments-mobile", "01.3 · Appuntamenti"))),
    (596, entries((previous + "membership-mobile", "01.2 · Club"), ("membership-mobile", "01.3 · Club"),
                  ("baseline/membership-card-mobile", "01.2 · Tessera"), ("membership-card-mobile", "01.3 · Tessera"))),
    (448, entries(("baseline/staff-calendar-desktop", "01.2 · Calendario"), ("staff-calendar-desktop", "01.3 · Calendario"))),
])

viewports = [(320, 740), (390, 844), (393, 852), (430, 932), (768, 1024), (1024, 1366),
             (1440, 900), (1920, 1080)]
views = [(f"layouts/home-{w}x{h}.webp", f"{w} × {h}") for w, h in viewports]
sheet("responsive-review.webp", "La Home alle otto dimensioni verificate", [
    (640, views[:4]), (464, views[4:6]), (462, views[6:]),
])

sheet("asset-coverage-review.webp", "Fotografia e copertura del team", [
    (600, entries(("home-mobile", "Brera"), ("layouts/onboarding-mobile", "Porta Venezia"),
                  ("treatment-details-mobile", "Viso"), ("layouts/photo-massage", "Pietre calde"))),
    (600, entries(("layouts/photo-hair", "Styling"), ("layouts/photo-nails", "Manicure"),
                  ("layouts/photo-product", "Cosmetici"), ("layouts/photo-gift", "Confezione regalo"))),
    (600, entries(("layouts/photo-lifestyle", "Rituale wellness"), ("layouts/photo-body", "Corpo · fase 01"),
                  ("specialist-profile-mobile", "Ritratto · Sofia"), ("layouts/team-fallback", "Team · iniziali"))),
])

# Revisione finale · catture del prototipo

Le immagini individuali sono fotogrammi del browser alla risoluzione della viewport. Aprire il singolo WebP per valutare testi, fotografie, controlli e spaziature a grandezza reale. La demo usa il 3 dicembre 2026 come giorno di riferimento.

| Percorso cliente | Cattura mobile · 390 × 844 |
|---|---|
| Scoperta | [Home](home-mobile.webp) · [Trattamenti](treatments-mobile.webp) · [Dettaglio](treatment-details-mobile.webp) |
| Scelta dello specialista | [Selezione](specialist-selection-mobile.webp) · [Profilo e disponibilità di Sofia](specialist-profile-mobile.webp) |
| Prenotazione | [Giorno e orario](booking-calendar-mobile.webp) · [Riepilogo](booking-summary-mobile.webp) · [Conferma](booking-confirmation-mobile.webp) |
| Gestione visite | [Appuntamenti](appointments-mobile.webp) |
| Bella Vita Club | [Carta e punti](membership-mobile.webp) · [Credenziale dimostrativa](membership-card-mobile.webp) |
| Preferenze | [Home in inglese con tema scuro](dark-theme-mobile.webp) |

| Reception | Cattura |
|---|---|
| Panoramica | [Desktop 1440 × 900](dashboard-desktop.webp) · [Mobile 390 × 844](dashboard-mobile.webp) |
| Agenda | [Colonne degli specialisti di Brera](staff-calendar-desktop.webp) |
| Clienti | [Anagrafica e scheda Giulia Rossi](customer-management-desktop.webp) |

## Confronti

- [Prima e dopo](before-after-review.webp) affianca screenshot delle due versioni. Il [registro della baseline](baseline/inventory.json) contiene i percorsi e le impronte SHA-256 degli originali.
- [Tavola mobile](mobile-overview.webp) segue il percorso dalla Home alla tessera.
- [Tavola desktop](desktop-overview.webp) comprende maison, reception, calendario e CRM.
- [Copertura fotografica](asset-coverage-review.webp) mostra gli scatti dentro al prodotto, inclusi il ritratto di Sofia, le iniziali del team e il trattamento corpo della fase 01.
- [Tavola responsive](responsive-review.webp) riunisce le otto dimensioni concordate. Le catture supplementari per le tavole si trovano in [layouts](layouts/).

## Riproduzione

L’ultima esecuzione in Chrome 158 su Windows ha verificato 15 scenari, 116 combinazioni di schermata e viewport e 30 controlli axe. Sono state registrate zero violazioni automatiche e zero pagine con overflow orizzontale. Il contrasto sul testo sovrapposto alle fotografie richiede un controllo umano. I 34 screenshot individuali comprendono i 16 richiesti e i 18 fotogrammi supplementari delle tavole.

Dalla radice del progetto compilare e avviare il prototipo con `npm.cmd run build` e `npm.cmd start`. Con il server attivo, in un secondo terminale eseguire `node scripts/visual-qa.mjs`. Chrome usa un profilo temporaneo isolato e il runner compone le tavole con Python e Pillow. Il [rapporto JSON](qa-results.json) contiene schermate, viewport, geometrie, immagini visibili, verifiche axe, scenari di interazione e misure locali. Registrare risultati su device fisici, tecnologie assistive e ulteriori motori browser con prove dedicate.

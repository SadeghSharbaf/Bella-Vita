# Percorso di sviluppo

Dal 6 dicembre 2026 lo sviluppo è sospeso dopo la fase 01.3. Le fasi 02–08 rimangono pianificate. Il pacchetto [v0.1.0-preview](docs/releases/v0.1.0-preview.md) conserva il prototipo web per la revisione e la futura ripresa.

| Fase | Risultato da esaminare | Condizione di passaggio |
|---|---|---|
| 00 · Fondazione | Ricerca verificabile, pubblico, architettura informativa, percorsi e schema dati | Ogni decisione progettuale è collegabile a un bisogno osservabile o a un'ipotesi dichiarata |
| 01 · Direzione visiva | Identità, token, componenti, direzioni Home e cinque concept interattivi in browser | Consegna della URL locale e di catture reali. Approvazione esplicita della direzione da parte del committente |
| 01.2 · Redesign fotografico | Tre Home eseguibili, percorso di prenotazione, Club e dashboard dei due atelier | [Confronto delle direzioni](docs/design/phase-01-2-concepts.md) e [revisione del prodotto completo](docs/phases/01-2.md). Scelta visiva del committente prima della fase 02 |
| 01.3 · Rifinitura finale | Direzione A approvata, UI mobile, Club, agenda staff e scheda cliente | [Revisione del prototipo](docs/phases/01-3.md) e approvazione esplicita per la fase successiva |
| 02 · App cliente | Flutter iOS/Android, localizzazione, accesso simulato, navigazione e flusso di prenotazione | Percorsi cliente eseguibili con fixture, verifica su dispositivi compatibili e stati di errore |
| 03 · Web operativo | Calendario, CRM, risorse, gestione economica, portale personale e web booking | Interazioni con dati mock persistenti durante il percorso e test dei permessi simulati |
| 04 · Dominio e dati | Monolite Go, migrazioni PostgreSQL, OpenAPI, ruoli, prenotazione, seed riproducibile | Test d'integrazione di isolamento organizzazioni, conflitto risorse e transizioni |
| 05 · Integrazione | Client collegati all'API, pagamento sandbox, cancellazione e riprogrammazione, notifiche | Prove end-to-end con retry e riconciliazione dei pagamenti |
| 06 · Estensioni | Registro fedeltà, gift card, lista d'attesa, marchi configurabili e report | Movimenti idempotenti, saldi verificabili e controllo della capacità dopo ogni offerta |
| 07 · Verifica | Concorrenza, sicurezza, accessibilità, regressione visiva, DST e prestazioni | Evidenze riproducibili, difetti prioritari risolti e limitazioni documentate |
| 08 · Portfolio | Build demo, caso studio IT/EN, diagrammi, immagini reali, cover 1600 × 1200 e walkthrough | Controllo delle dimensioni della cover e verifica di ogni flusso mostrato. Pubblicazione su autorizzazione |

In fase 02 validare le versioni Flutter/Dart e la toolchain iOS su macOS. In fase 03 fissare la versione compatibile di Next.js/TypeScript. In fase 04 verificare Go, pgx e PostgreSQL insieme su un ambiente riproducibile e bloccare i numeri di versione. I componenti accessori dipendono da un'esigenza misurabile. L'eventuale concierge consulta soltanto catalogo e slot restituiti dall'API e richiede conferma per prenotare.

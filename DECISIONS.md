# Decisioni di progetto

Il 6 dicembre 2026 il committente ha sospeso lo sviluppo nativo e ha richiesto la preparazione della preview web statica `v0.1.0-preview`. Il workflow Pages si avvia manualmente. [Note di rilascio](docs/releases/v0.1.0-preview.md)

## Revisione finale del 4 dicembre 2026

Il committente ha approvato **Immersive Editorial**. La fase 01.3 mantiene questa direzione nella maison e adotta la carta indipendente nel Club. Nella barra mobile «Agenda» identifica gli appuntamenti personali e lascia spazio a tutte e cinque le destinazioni a 320 px.

Lo spostamento conserva l'identificativo dell'appuntamento e rivalida la disponibilità alla conferma. Un riscatto riduce i punti spendibili. La progressione di livello usa i punti positivi guadagnati. Reception e CRM leggono lo stesso seed e il ledger della socia. [Dettagli della rifinitura](docs/design/final-refinement-review.md)

## Registro delle fasi precedenti

| Data | Scelta | Motivazione e conseguenza |
|---|---|---|
| 03/12/2026 | Editorial Luxury come proposta per la revisione | La foto degli interni identifica il luogo. Serif e corsivo danno ritmo alla Home. Modern Wellness e Dark Luxury restano confrontabili nella tavola delle direzioni. L'approvazione compete al committente. |
| 03/12/2026 | Una firma tipografica e un motivo botanico | Il punto terracotta chiude il logotipo. Le linee d'ulivo distinguono la tessera e si riducono a un segno semplice nella favicon. |
| 03/12/2026 | Foto sintetiche originali e font locali | Il build rimane utilizzabile offline dopo l'apertura sul server locale. La provenienza delle immagini e le licenze SIL OFL sono conservate insieme agli asset. |
| 03/12/2026 | HTML, CSS e moduli JavaScript per la fase di verifica | Si possono valutare i cinque concept su desktop e telefono senza emulatori, build nativi o servizi esterni. Le future applicazioni Flutter e web riprenderanno token, testi e flussi approvati. |
| 03/12/2026 | Un solo modello demo locale con seme deterministico | Home, agenda, incassi e punti leggono gli stessi record. L'orologio fisso di Milano rende ripetibile la revisione. La demo simula disponibilità e pagamento in sede con acconto zero. |
| 03/12/2026 | Tabelle navigabili e riepilogo vicino all'azione | Nella revisione Chrome, la tabella mobile ha richiesto il focus da tastiera. Sui telefoni il prezzo e la prenotazione sono stati portati sotto la foto del trattamento. |
| 03/12/2026 | Test accessibilità solo fra le dipendenze di sviluppo | axe-core si esegue dentro il browser di verifica. Applicazione e build funzionano con Node e file locali. |
| 04/12/2026 | Proporre Immersive Editorial per il prodotto cliente | A ottiene 84,5/100 nella [valutazione ponderata](docs/design/phase-01-2-concepts.md). Il primo gesto di prenotazione e la visita imminente sono visibili insieme alla sede. B e C restano navigabili per la decisione del committente. |
| 04/12/2026 | Due composizioni per cliente e reception | Testata editoriale sul desktop cliente, cinque destinazioni inferiori sui telefoni. La reception privilegia agenda e disponibilità. Il confronto incassi considera il periodo precedente e segnala uno storico parziale. |
| 04/12/2026 | Dieci fotografie locali e identità univoca per Sofia | Gli originali forniti hanno hash verificabili. I derivati seguono gli impieghi effettivi. Gli altri sette specialisti mantengono iniziali e nome. Il brief indica i volti e i trattamenti da commissionare. |
| 04/12/2026 | Prenotazione progressiva con un solo riepilogo | Il trattamento scelto passa a sede, specialista, data e conferma. La ricevuta esporta un evento iCalendar che mantiene l'orario di Milano anche in ora legale. Il pagamento è simulato in sede. |
| 04/12/2026 | Conservare il modello locale e l'archivio della fase 01 | Entrambe le aree leggono gli stessi record e il saldo premi. La precedente versione è recuperabile dal [pacchetto sorgente](design/previews/phase-01-2/baseline/phase-01-source.zip). La fase 02 richiede approvazione esplicita. |


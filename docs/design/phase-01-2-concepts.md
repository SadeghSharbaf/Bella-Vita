# Tre direzioni per la Home

**Direzione proposta: A · Immersive Editorial.** Nella prima schermata mobile convivono l’interno del salone, un’azione di prenotazione esplicita e il prossimo appuntamento della cliente. Sul desktop il titolo passa su un piano avorio e lascia alla foto un’inquadratura più ampia. Il committente conserva la decisione finale. [Confronto delle tre Home a 390 × 844](../../design/previews/phase-01-2/concepts-review.webp)

| Direzione | Composizione e priorità | Percorso immediato |
|---|---|---|
| [A · Immersive Editorial](http://127.0.0.1:4173/#concept-a) | A telefono la luce dell’atelier riempie la copertina. Il saluto, il titolo su due righe e il tasto occupano l’area in ombra. Seguono una riga di agenda, categorie sottolineate e una selezione asimmetrica di servizi. | Scegliere un rituale dal menu, aprire la visita imminente o passare alla foto successiva. La sede selezionata determina l’interno di apertura. |
| [B · Contemporary Wellness](http://127.0.0.1:4173/#concept-b) | Su una superficie salvia, la data e il nome della cliente precedono un appuntamento con specialista, luogo e orario. Le categorie sono illustrate, con accesso diretto ai preferiti. | Consultare l’appuntamento, prenotare o ritrovare un preferito. Il ritratto di Sofia compare soltanto quando il modello la assegna a quella visita. Gli altri casi usano la foto del trattamento. |
| [C · Private Luxury Club](http://127.0.0.1:4173/#concept-c) | Il verde bosco occupa il primo piano. Una carta digitale con nome, livello e fotografia del cofanetto introduce il saldo reale del ledger locale. | Aprire la carta e i premi, scegliere un rituale oppure gestire la visita dalla fascia sottostante. |

## Confronto ponderato

Giudizio progettuale interno basato sulle schermate aperte e sui percorsi provati. La scala va da 1 a 5: 3 indica una soluzione funzionale con limiti visibili, 4 una soluzione convincente con verifiche esterne ancora aperte. I mezzi punti distinguono differenze osservabili. Il totale somma ciascun voto diviso per cinque e moltiplicato per il peso.

| Criterio | Peso | A | B | C | Osservazione |
|---|---:|---:|---:|---:|---|
| Qualità compositiva | 25% | 4,5 | 3,5 | 4 | In A il cambio di scala tra copertina, appuntamento e selezione distingue tre compiti. B concentra più dati nella prima scheda. C ha un punto focale netto nella carta. |
| Uso della fotografia | 20% | 4,5 | 4 | 3,5 | A conserva arco e lettino sul telefono e apre l’inquadratura su desktop. B rende riconoscibile la professionista; la dimensione delle miniature limita il dettaglio. In C il cofanetto sostiene il club, mentre le immagini dei servizi arrivano più tardi. |
| Esperienza mobile | 15% | 4 | 4,5 | 3,5 | B mette agenda, prenotazione e preferiti nel primo tratto. A offre una copertina a tutta larghezza e un selettore fotografico manuale. C dedica più altezza al privilegio di socia. |
| Identità del marchio | 15% | 4 | 3,5 | 4,5 | La sede rende A riconoscibile, il monogramma e la carta distinguono C. In B la struttura dell’agenda è più familiare e dipende maggiormente dal ritratto per esprimere il marchio. |
| Facilità di prenotazione | 15% | 4 | 4,5 | 3,5 | I tre accessi aprono lo stesso catalogo. Il comando è dominante in A e immediatamente vicino all’agenda in B. In C condivide la riga con il saldo punti. |
| Accessibilità e coerenza | 10% | 4 | 4 | 4 | I filtri hanno stato premuto e nome, i preferiti identificano il servizio. La data di B ha richiesto un colore più scuro e la carta di C una correzione a 768 px. Il testo su foto richiede revisione per ogni futuro scatto. |
| **Totale su 100** | **100%** | **84,5** | **79** | **76,5** | B resta una buona scelta se la priorità aziendale diventa il ritorno frequente. C può guidare l’esperienza specifica delle socie. |

## Verifica delle viste

La vecchia Home a 390 px aveva un’introduzione autonoma, una fotografia arrotondata e un carosello di schede prima della visita. Nella nuova A la prenotazione è sulla copertina e la visita immediatamente sotto. A 1440 px, la barra superiore e la fascia orizzontale dell’appuntamento sostituiscono le due colonne di navigazione e strumenti della fase precedente. [Home precedente](../../design/previews/phase-01-2/baseline/home-390x844.png) · [Home desktop attuale](../../design/previews/phase-01-2/customer-desktop.webp)

- Le nove catture WebP sono uscite di `Page.captureScreenshot` di Chrome dal build locale. In ciascuna cella della tabella seguente l’immagine mantiene i pixel del viewport. Il confronto affiancato usa le tre catture da 390 px.
- Durante la prima revisione sono emersi un contrasto insufficiente sulla data di B e un superamento della larghezza a 768 px nella carta di C. Le correzioni usano il colore primario del testo sulla superficie salvia e una colonna della carta che può restringersi. Il ritratto sostituisce la ripetizione della foto viso nella visita iniziale di B.
- Nel passaggio finale Chrome ha verificato l’assenza di overflow per tutte e tre le viste a 320, 390, 393, 430, 768 e 1440 px. Il filtro Capelli mostra quattro varianti, aggiunta e rimozione aggiornano lo stato del cuore e il comando fotografico passa dalla sede al rituale viso.
- A 390 px axe-core ha restituito zero violazioni per le tre Home in italiano/chiaro e in inglese/scuro con le regole WCAG A/AA applicate. Restano aperte la valutazione con clienti reali, la prova con lettore di schermo e la verifica su dispositivi iOS e Android fisici.

| Viewport | A | B | C |
|---|---|---|---|
| 390 × 844 | [Editorial](../../design/previews/phase-01-2/concept-a-home.webp) | [Wellness](../../design/previews/phase-01-2/concept-b-home.webp) | [Club](../../design/previews/phase-01-2/concept-c-home.webp) |
| 393 × 852 | [Editorial](../../design/previews/phase-01-2/concept-a-home-393x852.webp) | [Wellness](../../design/previews/phase-01-2/concept-b-home-393x852.webp) | [Club](../../design/previews/phase-01-2/concept-c-home-393x852.webp) |
| 430 × 932 | [Editorial](../../design/previews/phase-01-2/concept-a-home-430x932.webp) | [Wellness](../../design/previews/phase-01-2/concept-b-home-430x932.webp) | [Club](../../design/previews/phase-01-2/concept-c-home-430x932.webp) |

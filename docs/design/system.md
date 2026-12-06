# Sistema visivo · Bella Vita

La fotografia introduce luoghi e gesti. Il cliente ritrova sempre nome, durata e prezzo come testo. In reception hanno priorità orari, disponibilità e cifre confrontabili. [Componenti e stati eseguibili](http://127.0.0.1:4173/#system) · [Token sorgente](../../packages/design-tokens/tokens.css)

## Firma e tipografia

La firma Bella Vita con il punto terracotta occupa la testata della maison e l'ingresso dell'area professionale. Tenerla su una sola riga. Riservare circa 12 px di respiro dai controlli adiacenti. La parola passa da 2,8 rem a 2,3 rem su telefono e a 1,95 rem nelle larghezze più strette. Il descrittore Beauty & Wellness accompagna il marchio quando lo spazio lo consente. Su fondi chiari la firma usa l'inchiostro, sui fondi scuri il testo chiaro del tema. Il ramo d'ulivo identifica la tessera, con tratto tenue e lontano dai dati della socia.

Cormorant Garamond dà voce alla copertina, ai nomi di trattamento e ai titoli del Club. Manrope serve per navigazione, testo d'uso, pulsanti, prezzi, orari e dati finanziari. Nel modello di base il corpo è 16 px, il secondario 14 px e le didascalie 12 px. Le composizioni editoriali adattano il display con `clamp()`. Attivare le cifre tabulari per valori messi a confronto. Font e licenze sono [distribuiti localmente](../../apps/web/public/fonts/README.md).

## Colore

| Base | Valore | Impiego |
|---|---|---|
| Warm Ivory | `#F8F5EF` | Fondo maison |
| Travertine | `#DED1BF` | Materia, divisori e piani secondari |
| Champagne | `#A18F72` | Dettagli decorativi della firma e della carta |
| Sage | `#77836B` | Accento della direzione wellness e dati grafici |
| Deep Forest | `#344435` | Azione principale, membership, riepilogo operativo |
| Primary Ink | `#20251F` | Testo su superfici chiare |

Dal rapporto delle luminanze sRGB dei token pieni si ottengono 14,34∶1 per inchiostro/avorio, 9,53∶1 per foresta/avorio, 5,21∶1 per testo secondario/avorio e 2,89∶1 per champagne/avorio. Riservare quest'ultima coppia agli ornamenti. Nel tema scuro il fondo verde antracite e il testo caldo danno 13,99∶1. Il testo scuro sul pulsante salvia chiaro dà 9,36∶1. Lo stato selezionato ha superficie, indicatore o testo propri. Successo, avviso, errore e informazioni hanno coppie dedicate nei due temi.

## Componenti della revisione 01.3

Nella barra cliente le cinque destinazioni hanno uguale larghezza. Un fondo salvia dietro l'icona e il peso dell'etichetta indicano la destinazione corrente. L'icona misura 23 px e ogni destinazione ha almeno 58 px di altezza. «Agenda» identifica gli appuntamenti personali nella barra breve. La pagina mantiene il titolo «I tuoi appuntamenti».

La selezione del professionista usa radio native raggruppate e un pulsante distinto per il profilo. Le iniziali appartengono alla persona indicata. I giorni sono scorribili, la data scelta è scritta per esteso sopra le fasce orarie e i periodi completamente occupati hanno un messaggio compatto. Il foglio profilo, la tessera e i dettagli di reception usano lo stesso dialogo accessibile. La carta Club è un componente testuale su fondo foresta con incisione botanica. La confezione regalo ha una sezione fotografica propria. [Revisione e confronti](final-refinement-review.md)

## Composizione e comportamento

| Elemento | Regola |
|---|---|
| Spazio e forma | Scala a passi di 4 px, con intervalli maggiori tra sezioni. Raggi di base da 4, 8 e 16 px. Una riga di agenda può usare una linea di separazione, mentre una scheda con foto richiede respiro per il soggetto. |
| Cliente su telefono | Navigazione inferiore con cinque destinazioni e stato corrente. Dettaglio e prenotazione riservano il margine inferiore al prezzo e all'azione di contesto. Considerare `safe-area-inset-bottom` e lasciare scorrere l'ultimo contenuto sopra la barra. |
| Cliente su desktop | Testata orizzontale, copertina su due piani, fascia per la visita, selezione asimmetrica. Nel layout intermedio la testata riduce le destinazioni visibili e conserva il menu. |
| Reception | Valori Manrope con cifre tabulari. Sul telefono precedenza alle prossime visite e al team. Su schermo largo timeline e grafico convivono e si possono approfondire separatamente. |
| Fotografia | Interni 4:3 e gesti in verticale. Impostare dimensioni intrinseche, ritaglio e punto focale per ciascun uso. La didascalia descrive il servizio, l'alt descrive lo scatto. La copertina ha priorità di caricamento. |
| Scelte | Annotare il selezionato con `aria-pressed`, testo o segno di spunta, la tappa con `aria-current`. Il calendario mostra le date utilizzabili, gli orari hanno etichette per disponibilità e selezione. |
| Catalogo e stati | Ricerca e categorie limitano il listino. L'assenza di risultati offre il ripristino. La pagina componenti espone disponibile, caricamento, invalido, valido, disabilitato e messaggi collegati ai campi. |
| Interazione | Controlli principali di circa 44 px su telefono, indicatori di focus visibili e icone lineari con nome accessibile. I dialoghi nativi diventano fogli inferiori sul telefono. Escape chiude e restituisce il focus. |
| Movimento | Transizioni di stato brevi, con base da 160 ms. L'avanzamento delle foto è manuale. Con movimento ridotto, le transizioni e le animazioni si accorciano e lo scorrimento usa il comportamento immediato. |

Le composizioni telefono cambiano intorno a 760 px. La testata e i singoli moduli si adattano anche alle larghezze intermedie. Gli otto viewport di revisione vanno da 320 × 740 a 1920 × 1080. [Confronto responsive](../../design/previews/phase-01-2/responsive-review.webp) · [Regole fotografiche e ritagli](photography-integration.md)

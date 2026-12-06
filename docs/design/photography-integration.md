# Fotografia · Bella Vita 01.2

L’atelier di Brera presenta profondità, archi in ombra e un lettino in primo piano. Porta Venezia apre il campo su un salotto e sulle finestre della strada. Il cambio di sede può così mostrare al cliente in quale spazio sta prenotando. Nei trattamenti la fotografia avvicina al gesto professionale. Nel Club, una composizione con il cofanetto distingue la carta regalo dai prodotti riscattabili.

## Provenienza e conservazione

Il committente ha fornito dieci WebP editoriali generati per una marca immaginaria. L’inventario è stato verificato prima dell’estrazione. I nomi appartengono tutti all’elenco atteso, con file normali e percorsi risolti sotto `design/assets/`. I dieci file sono stati decodificati e ispezionati visivamente insieme. Gli interni misurano 1448 × 1086 px. Gli altri otto scatti misurano 1122 × 1402 px. Una fotografia della prima fase documenta il trattamento con spazzola per il corpo.

Il [manifest](../../design/assets/asset-manifest.json) associa ogni originale a dimensioni, byte, hash SHA-256, testo alternativo IT/EN, punto focale, dimensioni d’impiego, derivati e percorsi del progetto. Le copie a grandezza originale in `apps/web/public/editorial/` hanno lo stesso hash del corrispondente file fornito. L’asset corpo utilizza l’originale già distribuito nella preview precedente. Il build esistente copia la directory pubblica in `dist/public/`.

## Mappa d’impiego

| Identificatore | File sorgente | Ruolo editoriale e indicazione di taglio |
|---|---|---|
| `hero` | `interiors/milano-brera.webp` | Sede Brera, copertina e selezione dell’atelier. Nel taglio stretto proteggere lettino, luce e spigolo dell’arco. |
| `venezia` | `interiors/milano-porta-venezia.webp` | Sede Porta Venezia. Conservare tavolino e finestra per comunicare l’identità della seconda sede. |
| `facial` | `treatments/facial-luminosita.webp` | Rituale Viso Luminosità e famiglia viso. Il pennello che stende la maschera deve restare leggibile. |
| `massage` | `treatments/hot-stone-massage.webp` | Massaggio Pietre Calde e famiglia massaggi. Mantenere mani e pietre vicine al centro del fotogramma. |
| `hair` | `treatments/hair-styling.webp` | Piega Signature e famiglia capelli. Tagliare preservando l’incontro tra spazzola e onde. |
| `nails` | `treatments/manicure.webp` | Manicure Essenziale e famiglia mani. Proteggere le dita della cliente e la lima. |
| `specialist` | `specialists/specialist-01.webp` | Sofia Bianchi, Brera. Il ritaglio d’identificazione privilegia il volto nel terzo superiore. |
| `product` | `products/skincare-collection.webp` | Prodotti e premi del Club. La composizione comprende flacone alto, siero e crema. |
| `gift` | `membership/gift-card.webp` | Carta regalo e confezione del Club. La carta visibile davanti al cofanetto è parte del soggetto. |
| `lifestyle` / `wellness` | `lifestyle/wellness-ritual.webp` | Benvenuto e famiglia benessere. Un momento di riposo con tisana. Entrambi gli identificatori condividono gli stessi URL. |
| `body` | `apps/web/public/images/body.webp` | Famiglia corpo, collezione 01. Il trattamento con spazzola rimane associato alla sua fotografia. |

Le immagini di famiglia accompagnano più voci di listino. L’alt descrive ciò che si vede nella foto. Soltanto Sofia dispone di un ritratto. Il [brief dei soggetti mancanti](missing-assets.md) assegna sette ritratti distinti e indica i primi trattamenti per i quali commissionare uno scatto specifico.

## Consegna al browser

`picture(id, lang, options)` produce un elemento `img` con dimensioni intrinseche, testo alternativo localizzato e `srcset` di sole risorse locali. Ogni candidato ridotto è stato generato direttamente dall’originale con ricampionamento Lanczos e WebP qualità 81. Le larghezze di 160, 480 e 800 px servono rispettivamente per miniature, moduli mobili e colonne ampie. Il ritratto ha varianti di 96, 240 e 560 px. Le immagini più grandi usano il sorgente fornito. Le proporzioni restano identiche entro l’arrotondamento di un pixel.

Le foto in secondo piano utilizzano `loading="lazy"`, `decoding="async"` e `sizes="auto, …"` con fallback responsive. Indicare `priority: true` per la singola foto visibile principale. La variante eager riceve `fetchpriority="high"`. Per un ritratto fisso passare la larghezza CSS, ad esempio `sizes: "48px"`. La coppia `--crop-x` e `--crop-y` permette di adattare il punto focale alla composizione. Con `decorative: true` l’alt è vuoto, utile accanto a un’etichetta che ha già nominato l’elemento.

## Misure dei file

| Utilizzo | Candidato | Byte | Originale | Risparmio per richiesta |
|---|---:|---:|---:|---:|
| Interno di Brera su colonna mobile | 480 px | 26.374 | 186.292 | 85,8% |
| Maschera viso in un modulo ampio | 800 px | 61.436 | 136.940 | 55,1% |
| Ritratto a 48 px con densità 2× | 96 px | 2.860 | 101.968 | 97,2% |
| Thumbnail del cofanetto | 160 px | 6.326 | 174.882 | 96,4% |

Questi valori confrontano i byte sul disco per una singola richiesta quando il browser sceglie quel candidato. La densità del display, il layout e la cache influenzano la scelta effettiva. Il controllo del modulo ha verificato la presenza di 110 riferimenti src/srcset generati per undici foto in due lingue, il testo alternativo decorativo, le dimensioni intrinseche, l’alias del benessere e la priorità della copertina.

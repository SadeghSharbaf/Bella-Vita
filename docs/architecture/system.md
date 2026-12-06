# Architettura iniziale

## Confini del sistema

Il primo rilascio da valutare è un prototipo web locale con dati dimostrativi. L'architettura seguente è la destinazione delle fasi successive. La scelta del monolite modulare consente di confermare prenotazione, occupazione delle risorse e storico nello stesso commit di database.

~~~mermaid
flowchart LR
  M[App Flutter] --> API[API REST Go]
  W[Prenotazione web] --> API
  A[Area amministrativa] --> API
  S[Portale staff] --> API
  API --> AUTH[Identità e permessi]
  API --> BOOK[Catalogo e prenotazioni]
  API --> FIN[Pagamenti e fedeltà]
  API --> REP[Report e privacy]
  BOOK --> DB[(PostgreSQL)]
  FIN --> DB
  AUTH --> DB
  REP --> DB
  DB --> JOB[Worker eventi in uscita]
  JOB --> P[Adapter email e push]
  STR[Webhook Stripe test] --> FIN
~~~

**Contratti.** Un documento OpenAPI versionato descriverà le risorse pubbliche e autenticate. Il catalogo pubblico si risolve dallo slug dell'organizzazione. Le operazioni private ricavano la tenancy e i permessi dalla sessione verificata. I client inviano riferimenti di entità e intenzioni. Prezzi finali, compatibilità, disponibilità e transizioni sono decisi dal server. Conflitto operativo (409), input invalido (422) e sessione scaduta (401) permettono azioni di recupero diverse.

**Moduli.** Identity gestisce sessioni e ruoli. Organization controlla marchio, sedi e permessi territoriali. Catalog espone servizi e operatori abilitati. Booking è proprietario di disponibilità, intervalli e stati. Payments conserva riferimenti del provider e movimenti in centesimi. Loyalty registra addebiti e accrediti. Reporting legge i movimenti effettivi. Privacy e Notifications governano preferenze, esportazione e comunicazioni.

## Algoritmo di disponibilità previsto

1. Risolvere servizio, sede, prezzo e fuso. Intersecare orari di organizzazione, sede e specialista, includendo giorni festivi, ferie, pause e preavviso minimo.
2. Espandere nel giorno civile locale solamente gli slot ammessi dall'intervallo di prenotazione. Convertire ogni istante in un intervallo reale semiaperto che comprenda preparazione e riordino. Nella transizione primaverile saltare le ore inesistenti. Nel ritorno all'ora solare distinguere gli istanti ambigui usando offset e identificatore dello slot.
3. Intersecare disponibilità di personale qualificato, cabina e attrezzature. Per la prima disponibilità restituire uno slot prenotabile da almeno una combinazione valida. Un orario visto dal cliente può essere assegnato prima della conferma.
4. Alla conferma o alla creazione dell'opzione temporanea, rieseguire la verifica e assegnare tutte le risorse in una transazione. Usare un vincolo di esclusione su tenant, risorsa e intervallo temporale sovrapposto per le allocazioni attive. Ordinare deterministicamente le risorse prima di acquisire i lock. In caso di conflitto annullare la transazione e proporre orari aggiornati.
5. Per la riprogrammazione sostituire vecchie e nuove allocazioni nella stessa transazione. Un conflitto mantiene valido l'appuntamento originale. La cancellazione libera le risorse e conserva la traccia dell'operazione.

## Macchina a stati prevista

| Stato corrente | Transizioni ammesse | Prerequisito |
|---|---|---|
| Nuova richiesta | Pending Payment, Confirmed | Risorse assegnate. Conferma immediata per pagamento in salone |
| Pending Payment | Confirmed, Expired, Cancelled | Pagamento verificato oppure opzione scaduta o annullata |
| Confirmed | Checked In, Cancelled, No Show | Policy applicata secondo orario, ruolo e sede |
| Checked In | In Progress | Operatore autorizzato |
| In Progress | Completed | Operatore autorizzato |
| Completed, Expired, Cancelled, No Show | Terminali | Una nuova visita genera una nuova prenotazione |

Il ritorno dal checkout non prova il pagamento. Verificare firma, importo, valuta, organizzazione e appuntamento nel webhook. Memorizzare l'identificatore dell'evento con un vincolo univoco. Un'opzione già scaduta richiede riconciliazione se il provider comunica un pagamento tardivo. Non assegnare automaticamente una cabina ormai occupata. Un worker ritenta notifiche ed eventi con una chiave idempotente.

## Dati e accesso

- Ogni tabella di dominio ha una chiave di organizzazione. Le chiavi esterne composte impediscono riferimenti tra organizzazioni. I criteri di lettura includono tenant e perimetro del ruolo. Considerare row-level security come secondo controllo e provarla con più tenant.
- La receptionist vede le sedi assegnate. Un dipendente opera sui propri appuntamenti secondo permesso. Il cliente vede il proprio storico. Gli ID opachi non sostituiscono le verifiche di proprietà.
- Hash robusto delle password, cookie di sessione protetti e controllo CSRF sui flussi web. Token brevi e rinnovo con rotazione dove appropriato. Limitazione richieste sui flussi di accesso, codici di verifica e creazione opzioni. Validazione dei campi al confine API.
- Registrare soltanto dati operativi strettamente necessari. Separare il consenso marketing da prenotazione e promemoria. Tracciare versione, canale e data di scelta. Pianificare richieste di accesso/esportazione e cancellazione con verifica dell'identità e regole di conservazione da definire prima dell'uso reale.
- Nessun campo carta nel database. Segreti esclusi dal controllo versione. Log strutturati con identificatori tecnici e redazione dei contatti. L'anteprima locale non produce documenti fiscali. Conservazione e requisiti commerciali italiani richiedono una verifica dedicata.

## Prove previste al collegamento API

Due richieste per lo stesso operatore, la stessa cabina oppure la stessa attrezzatura possono produrre una sola allocazione attiva. Provare anche scadenza simultanea al webhook, retry dopo timeout, replay di un evento, errore nel cambio sede, festività, cambio d'ora di marzo e ottobre, intervalli adiacenti e note interne invisibili al cliente. Per ogni endpoint privato provare accesso corretto, altra sede, altro tenant e altro cliente.

Il [modello dati](data-model.md) identifica chiavi e responsabilità. La fase 04 tradurrà i vincoli in migrazioni e test di integrazione.

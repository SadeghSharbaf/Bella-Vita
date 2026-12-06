# Navigazione e percorsi

## Architettura informativa prevista

- **Cliente.** Home per riprendere la visita, servizi per categoria, appuntamenti futuri e storico, premi e tessera, profilo con preferenze. La prenotazione ha un percorso dedicato e conserva la selezione tornando al passo precedente.
- **Link del centro.** Il percorso `/booking/{slug}` identifica il marchio pubblico. La persona sceglie il servizio, riconosce la sede, verifica il contatto e ottiene conferma. La creazione di un account può seguire la visita.
- **Team.** La giornata personale apre sulle prossime visite. I dettagli contengono durata, sala e azione successiva. Turni e notifiche sono destinazioni secondarie.
- **Amministrazione.** Dashboard, calendario e appuntamenti per le operazioni quotidiane. Clienti, servizi, team e sedi per le anagrafiche. Pagamenti, fidelizzazione, marketing, report e impostazioni raggruppano le attività trasversali.

## Prenotazione

~~~mermaid
flowchart TD
  A[Home o link del centro] --> B[Servizio e prezzo]
  B --> C[Sede abilitata]
  C --> D[Specialista o prima disponibilità]
  D --> E[Data e orario locale]
  E --> F[Riepilogo e regole]
  F --> G{Modalità}
  G -->|In salone| H[Conferma]
  G -->|Acconto o integrale| I[Opzione temporanea]
  I --> J[Pagamento di prova]
  J --> H
  I -->|Scaduta| E
  F -->|Slot occupato| E
  H --> K[Prossimi appuntamenti]
~~~

Un cambio di sede richiede di verificare specialista e orario. Il prezzo va ricalcolato anche tornando al riepilogo dopo una modifica. In assenza di slot, offrire un'altra data o un altro specialista. Dopo la scadenza dell'opzione, conservare servizio e sede per facilitare il recupero.

## Ritorno, fedeltà e operatività

| Ingresso | Decisioni | Esito |
|---|---|---|
| Appuntamento futuro | Aprire il dettaglio, leggere le condizioni, scegliere una nuova data | La riprogrammazione aggiorna calendario, risorse e notifica in modo coerente |
| Tessera personale | Leggere saldo e soglia, aprire un premio | Il riscatto riuscito genera una voce nel registro e aggiorna il saldo |
| Agenda del team | Aprire visita assegnata, registrare arrivo, iniziare, completare | Si aggiorna lo stato condiviso e il registro delle transizioni |
| Dashboard | Scegliere periodo e sede, leggere incassi e occupazione, aprire l'agenda | L'elenco usa lo stesso intervallo e lo stesso filtro di sede |

La specifica descrive i percorsi del prodotto. I cinque concept permettono di valutarne la gerarchia prima dell'implementazione nativa.

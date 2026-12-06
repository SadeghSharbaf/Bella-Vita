# Modello dati proposto

Questa bozza definisce i confini delle entità per le successive migrazioni. I campi monetari terminano in `_cents` e hanno una valuta esplicita, inizialmente EUR. Le entità hanno ID UUID. Le relazioni di dominio sono tenant-scoped mediante chiavi composte `(organization_id, id)`. Orari prenotati, movimenti e audit usano istanti con fuso. Le regole ricorrenti dei turni conservano giorno della settimana, ora civile e zona IANA.

~~~mermaid
erDiagram
  organizations ||--o{ branches : contiene
  organizations ||--|| brand_settings : configura
  organizations ||--o{ customers : serve
  branches ||--o{ resources : ospita
  users ||--o{ user_roles : riceve
  roles ||--o{ user_roles : assegna
  roles ||--o{ role_permissions : abilita
  permissions ||--o{ role_permissions : definisce
  organizations ||--o{ employees : impiega
  employees ||--o{ employee_services : esegue
  services ||--o{ employee_services : qualifica
  branches ||--o{ branch_services : offre
  services ||--o{ branch_services : propone
  service_categories ||--o{ services : raggruppa
  customers ||--o{ appointments : prenota
  branches ||--o{ appointments : ospita
  appointments ||--|{ appointment_items : contiene
  services ||--o{ appointment_items : specifica
  appointments ||--o{ appointment_resource_allocations : occupa
  resources ||--o{ appointment_resource_allocations : assegna
  appointments ||--o{ appointment_status_history : traccia
  appointments ||--o{ payments : incassa
  payments ||--o{ refunds : rimborsa
  customers ||--|| loyalty_accounts : possiede
  loyalty_accounts ||--o{ loyalty_transactions : registra
~~~

## Dizionario dei dati

| Entità | Dati e legame principale | Vincolo o uso |
|---|---|---|
| organizations | Nome pubblico, slug, fuso principale, stato | Slug pubblico univoco |
| brand_settings | Logo, ruoli semantici dei colori, font autorizzati | Una configurazione attiva per organizzazione |
| branches | Organizzazione, nome, indirizzo, fuso | Appartenenza a una sola organizzazione |
| users | Identità di accesso verificata, hash, stato | Sessioni revocabili, nessuna password in chiaro |
| roles, permissions, role_permissions | Ruoli e azioni ammesse | Coppia ruolo-permesso univoca |
| user_roles | Organizzazione, utente, ruolo, eventuale sede | Il perimetro della sede si applica al ruolo assegnato |
| customers | Organizzazione, contatto, identità opzionale | L'ospite può verificare il contatto prima di avere un account |
| employees | Organizzazione, utente, nome pubblico, stato | Collegamento alle sedi tramite employee_branches |
| employee_branches | Operatore e sede | Coppia univoca nello stesso tenant |
| service_categories, services | Categoria, nome/descrizione localizzati, durata, preparazione, riordino e listino | Durata positiva, importi non negativi, flag attivo |
| employee_services, branch_services | Qualifiche degli operatori e catalogo di sede | Coppie univoche, eventuale prezzo della sede |
| working_hours | Organizzazione, sede od operatore, giorno, orari e pause | Ambito univoco della regola, intervalli coerenti |
| holidays, staff_leaves | Chiusure e assenze con intervallo | Riduzione della disponibilità prevista |
| resources | Persona prenotabile, cabina o attrezzatura, sede | Allocare ciascuna unità con capacità uno |
| service_resource_requirements | Servizio, tipo risorsa e quantità | Requisiti espliciti del servizio |
| appointments | Cliente, sede, istanti, stato, scadenza, modalità di pagamento | Indici per tenant/sede/inizio e tenant/cliente/inizio |
| appointment_items | Appuntamento, servizio, operatore, prezzo e durata concordati | Valori storicizzati per conservare le condizioni di vendita |
| appointment_resource_allocations | Appuntamento, risorsa, intervallo e flag attivo | Esclusione degli intervalli sovrapposti per risorsa attiva |
| appointment_status_history | Appuntamento, stato precedente e nuovo, autore, istante | Aggiunta nello stesso commit della modifica |
| payments, refunds | Appuntamento o pagamento originario, provider, importo, valuta e stato | ID provider e chiave idempotente univoci nel rispettivo ambito |
| payment_events | Provider, ambiente, ID evento, esito di elaborazione | Una sola applicazione per evento verificato |
| loyalty_accounts, loyalty_transactions | Cliente e movimenti punti con causale, sorgente e segno | Saldo dalla somma movimenti. Un solo accredito per evento qualificante |
| rewards, coupons | Costo in punti, condizioni e finestre di validità | Verifica limiti al riscatto |
| gift_cards, gift_card_transactions | Identificatore di riscatto protetto, valore iniziale e movimenti | Addebito atomico con verifica del saldo |
| waitlist | Cliente, preferenze di data, sede e servizio | Offerta esplicita con scadenza e conferma |
| notifications, notification_preferences | Destinatario, evento, canale, stato, preferenze | Chiave di deduplicazione per invio e destinatario |
| privacy_consents | Finalità, versione informativa, scelta, istante | Marketing facoltativo e tracciabile |
| audit_logs | Attore, azione, entità, istante, organizzazione | Accesso limitato, niente segreti o dati di carta |

Un contesto dimostrativo completo con otto operatori, ventiquattro servizi, cinquanta clienti e centocinquanta appuntamenti arriverà con il seed ripetibile della fase 04. L'anteprima richiede soltanto i record coerenti necessari a valutare i concept.

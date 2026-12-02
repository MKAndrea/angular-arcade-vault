# NexusGuild / Arcade Vault — Frontend (Angular 22)

Applicazione web in stile **RPG / Fantasy Guild** sviluppata con **Angular 22** e **Tailwind CSS 4** per gestire missioni, cacciatori, party e comandanti di gilda.

---

## Funzionalità Principali

- **Sala di Comando (`/sala-gilda`)**: Dashboard della roccaforte, gestione comandanti autorizzati e stato della connessione con il backend.
- **Bacheca Spedizioni (`/spedizioni` & `/missione/:id`)**: Elenco delle missioni epiche, dettaglio incarico, assegnazione a party/cacciatori e completamento/rilascio.
- **Nuova Missione (`/nuova-missione`)**: Form reattivo per pubblicare nuovi contratti di caccia con grado di pericolo e ricompensa.
- **Albo Cacciatori (`/albo-cacciatori`)**: Consultazione mercenari disponibili, arruolamento nei ranghi, congedo e creazione di nuovi Party.
- **Fallback offline automatico**: Se il backend Spring Boot non è raggiungibile su `http://localhost:8080`, il servizio `GildaService` carica automaticamente dati locali dimostrativi.

## Controlli di Sicurezza per la Registrazione dei Comandanti (v13.0)

1. **Verifica della Chiave Segreta del Bastione**:
   * Per registrare un nuovo ufficiale come Comandante nella Sala Gilda (`/sala-gilda`), è obbligatorio inserire la **Chiave Segreta di Sicurezza** del regno (codice demo locale: `nexus-gilda`). Se errata, la richiesta viene respinta.
2. **Controllo sul Grado di Potere Minimo**:
   * Il sistema verifica che il livello/grado di potere inserito sia **almeno 50** (`Validators.min(50)`).

## Stack Tecnologico

- **Angular 22** (Standalone Components, Signals, Computed, Guard, Pipe e Direttive custom)
- **Tailwind CSS 4** & **TypeScript**
- **Backend compatibile**: [arcade-vault-backend](https://github.com/MKAndrea/arcade-vault-backend) (Spring Boot 3 + Java 21 su `http://localhost:8080/api`)

---

## Avvio in Locale

```bash
npm install
npm start
```

Apri [http://localhost:4200](http://localhost:4200) nel browser.

```bash
# Build di produzione
npm run build
```

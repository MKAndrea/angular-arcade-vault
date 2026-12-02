import { HttpClient } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { CacciatoreAlleatoInterface, ComandanteInterface, MissioneInterface, PartyInterface } from '../types/missione';

@Injectable({
  providedIn: 'root',
})
export class GildaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api';

  // Stato reattivo Missioni
  private readonly missioni = signal<MissioneInterface[]>([]);
  readonly missioni$ = this.missioni.asReadonly();
  readonly missioniAttive = computed(() => this.missioni().filter((m) => !m.completata).length);
  readonly oroGuadagnato = computed(() =>
    this.missioni()
      .filter((m) => m.completata)
      .reduce((tot, m) => tot + m.ricompensaOro, 0),
  );

  // Stato reattivo Comandanti
  private readonly comandantiRegistrati = signal<ComandanteInterface[]>([]);
  readonly comandanti$ = this.comandantiRegistrati.asReadonly();
  readonly utenteAutenticato = signal<ComandanteInterface | null>(null);

  // Stato reattivo Cacciatori (Albo e Arruolati)
  readonly cacciatoriAlleati = signal<CacciatoreAlleatoInterface[]>([]);
  private readonly arruolati = signal<CacciatoreAlleatoInterface[]>([]);
  readonly arruolati$ = this.arruolati.asReadonly();
  readonly totaleArruolati = computed(() => this.arruolati().length);

  // Stato reattivo Party
  private readonly partyRegistrati = signal<PartyInterface[]>([]);
  readonly partyRegistrati$ = this.partyRegistrati.asReadonly();
  readonly totaleParty = computed(() => this.partyRegistrati().length);

  // Indicatori di stato / notifiche
  readonly caricamentoInCorso = signal<boolean>(false);
  readonly erroreRete = signal<string | null>(null);
  readonly ultimoMessaggioInviato = signal<string | null>(null);
  readonly backendConnesso = signal<boolean>(false);

  constructor() {
    effect(() => {
      console.log(
        `[NexusGuild] Incarichi: ${this.missioniAttive()} | Tesoro: ${this.oroGuadagnato()} MO | Party: ${this.totaleParty()}`
      );
    });

    // Carica tutti i dati iniziali dal backend Spring Boot
    this.caricaDatiIniziali();
  }

  // --- CARICAMENTO DATI DAL BACKEND SPRING BOOT ---
  caricaDatiIniziali() {
    this.caricamentoInCorso.set(true);
    this.erroreRete.set(null);

    // Carica Missioni
    this.http.get<MissioneInterface[]>(`${this.baseUrl}/missioni`).subscribe({
      next: (dati) => {
        this.missioni.set(dati);
        this.backendConnesso.set(true);
        this.caricamentoInCorso.set(false);
      },
      error: () => {
        console.warn('[NexusGuild] Backend Spring Boot offline su http://localhost:8080. Uso dati di fallback locali.');
        this.backendConnesso.set(false);
        this.caricaDatiFallback();
        this.caricamentoInCorso.set(false);
      },
    });

    // Carica Comandanti
    this.http.get<ComandanteInterface[]>(`${this.baseUrl}/comandanti`).subscribe({
      next: (dati) => {
        this.comandantiRegistrati.set(dati);
        if (dati.length > 0 && !this.utenteAutenticato()) {
          this.utenteAutenticato.set(dati[0]);
        }
      },
      error: () => {},
    });

    // Carica Cacciatori Arruolati
    this.http.get<CacciatoreAlleatoInterface[]>(`${this.baseUrl}/cacciatori?arruolato=true`).subscribe({
      next: (dati) => this.arruolati.set(dati),
      error: () => {},
    });

    // Carica Cacciatori Albo
    this.http.get<CacciatoreAlleatoInterface[]>(`${this.baseUrl}/cacciatori?arruolato=false`).subscribe({
      next: (dati) => this.cacciatoriAlleati.set(dati),
      error: () => {},
    });

    // Carica Party
    this.http.get<PartyInterface[]>(`${this.baseUrl}/parties`).subscribe({
      next: (dati) => this.partyRegistrati.set(dati),
      error: () => {},
    });
  }

  // --- GESTIONE COMANDANTI ---
  autenticaComandante(cmd: ComandanteInterface) {
    this.utenteAutenticato.set(cmd);
  }

  disconnettiSessione() {
    this.utenteAutenticato.set(null);
  }

  registraNuovoComandante(nuovo: ComandanteInterface) {
    this.comandantiRegistrati.update((prev) => [...prev, nuovo]);
    this.utenteAutenticato.set(nuovo);

    this.http.post<ComandanteInterface>(`${this.baseUrl}/comandanti`, nuovo).subscribe({
      error: (err) => console.error('[NexusGuild] Errore salvataggio comandante su backend:', err),
    });
  }

  // --- GESTIONE CACCIATORI & ARRUOLAMENTO ---
  arruolaCacciatore(cacciatore: CacciatoreAlleatoInterface) {
    if (this.arruolati().some((c) => c.id === cacciatore.id)) {
      this.ultimoMessaggioInviato.set(`${cacciatore.name} fa già parte dei ranghi della gilda!`);
      return;
    }
    const cacciatoreConRango = { ...cacciatore, rango: cacciatore.rango ?? Math.floor(Math.random() * 3) + 2 };
    this.arruolati.update((prev) => [...prev, cacciatoreConRango]);
    this.cacciatoriAlleati.update((prev) => prev.filter((c) => c.id !== cacciatore.id));
    this.ultimoMessaggioInviato.set(`Corvo inviato con successo! ${cacciatore.name} è stato arruolato nella Gilda.`);

    this.http.patch(`${this.baseUrl}/cacciatori/${cacciatore.id}/arruola`, {}).subscribe({
      error: (err) => console.error('[NexusGuild] Errore arruolamento cacciatore su backend:', err),
    });
  }

  congedaCacciatore(id: number) {
    const target = this.arruolati().find((c) => c.id === id);
    if (!target) return;
    this.arruolati.update((prev) => prev.filter((c) => c.id !== id));
    this.cacciatoriAlleati.update((prev) => [...prev, target]);
    this.partyRegistrati.update((parties) =>
      parties
        .map((p) => ({
          ...p,
          membri: p.membri.filter((m) => m !== target.name),
        }))
        .filter((p) => p.membri.length > 0)
    );
    this.ultimoMessaggioInviato.set(`${target.name} è stato congedato con onore.`);

    this.http.patch(`${this.baseUrl}/cacciatori/${id}/congeda`, {}).subscribe({
      error: (err) => console.error('[NexusGuild] Errore congedo cacciatore su backend:', err),
    });
  }

  isArruolato(id: number): boolean {
    return this.arruolati().some((c) => c.id === id);
  }

  aggiungiCacciatoreEsterno(nuovo: Omit<CacciatoreAlleatoInterface, 'id'>) {
    const cacciatoreTemp: CacciatoreAlleatoInterface = {
      ...nuovo,
      id: Date.now(),
      rango: nuovo.rango ?? 3,
    };
    this.cacciatoriAlleati.update((prev) => [cacciatoreTemp, ...prev]);
    this.ultimoMessaggioInviato.set(`Mercenario ${nuovo.name} registrato nell'Albo con successo!`);

    this.http.post<CacciatoreAlleatoInterface>(`${this.baseUrl}/cacciatori`, cacciatoreTemp).subscribe({
      next: (salvato) => {
        this.cacciatoriAlleati.update((prev) => prev.map((c) => (c.id === cacciatoreTemp.id ? salvato : c)));
      },
      error: (err) => console.error('[NexusGuild] Errore aggiunta cacciatore su backend:', err),
    });
  }

  // --- GESTIONE PARTY ---
  creaParty(nomeParty: string, membriNomi: string[]) {
    if (!nomeParty.trim() || membriNomi.length === 0) return;
    const membriObj = this.arruolati().filter((c) => membriNomi.includes(c.name));
    const ranghi = membriObj.map((c) => c.rango ?? 3);
    const rangoMedio = ranghi.length > 0 ? Math.round(ranghi.reduce((a, b) => a + b, 0) / ranghi.length) : 3;
    const rangoMax = ranghi.length > 0 ? Math.max(...ranghi) : 3;

    const nuovoParty: PartyInterface = {
      id: Date.now(),
      nomeParty: nomeParty.trim(),
      membri: membriNomi,
      rangoMedio,
      rangoMax,
      dataCreazione: new Date(),
    };

    this.partyRegistrati.update((prev) => [nuovoParty, ...prev]);
    this.ultimoMessaggioInviato.set(`Party "${nuovoParty.nomeParty}" (Rango ${rangoMedio}) fondato con successo!`);

    this.http.post<PartyInterface>(`${this.baseUrl}/parties`, nuovoParty).subscribe({
      next: (salvato) => {
        this.partyRegistrati.update((prev) => prev.map((p) => (p.id === nuovoParty.id ? salvato : p)));
      },
      error: (err) => console.error('[NexusGuild] Errore salvataggio party su backend:', err),
    });
  }

  eliminaParty(id: number) {
    this.partyRegistrati.update((prev) => prev.filter((p) => p.id !== id));
    this.ultimoMessaggioInviato.set('Party sciolto con successo.');

    this.http.delete(`${this.baseUrl}/parties/${id}`).subscribe({
      error: (err) => console.error('[NexusGuild] Errore eliminazione party su backend:', err),
    });
  }

  inviaCorvoMessaggero(cacciatore: CacciatoreAlleatoInterface) {
    this.ultimoMessaggioInviato.set(
      `Corvo spedito a ${cacciatore.name} (${cacciatore.email}). Richiesta di alleanza inoltrata.`
    );
  }

  chiudiNotificaCorvo() {
    this.ultimoMessaggioInviato.set(null);
  }

  // --- GESTIONE MISSIONI (CRUD REST) ---
  getMissione(id: number): MissioneInterface | undefined {
    return this.missioni().find((m) => m.id == id);
  }

  aggiungiMissione(nuova: Omit<MissioneInterface, 'id' | 'assegnata' | 'squadraAssegnata'>) {
    const missioneTemp: MissioneInterface = {
      ...nuova,
      id: Date.now(),
      completata: false,
      assegnata: false,
      squadraAssegnata: [],
    };
    this.missioni.update((prev) => [missioneTemp, ...prev]);

    this.http.post<MissioneInterface>(`${this.baseUrl}/missioni`, missioneTemp).subscribe({
      next: (salvata) => {
        this.missioni.update((prev) => prev.map((m) => (m.id === missioneTemp.id ? salvata : m)));
      },
      error: (err) => console.error('[NexusGuild] Errore salvataggio missione su backend:', err),
    });
  }

  assegnaMissioneASquadra(missioneId: number, squadra: string[]) {
    this.missioni.update((lista) =>
      lista.map((m) => (m.id === missioneId ? { ...m, assegnata: true, squadraAssegnata: squadra } : m))
    );

    this.http
      .patch<MissioneInterface>(`${this.baseUrl}/missioni/${missioneId}/assegna`, { squadra })
      .subscribe({
        error: (err) => console.error('[NexusGuild] Errore assegnazione missione su backend:', err),
      });
  }

  rilasciaMissione(missioneId: number) {
    this.missioni.update((lista) =>
      lista.map((m) => (m.id === missioneId ? { ...m, assegnata: false, squadraAssegnata: [] } : m))
    );

    this.http.patch<MissioneInterface>(`${this.baseUrl}/missioni/${missioneId}/rilascia`, {}).subscribe({
      error: (err) => console.error('[NexusGuild] Errore rilascio missione su backend:', err),
    });
  }

  cambiaStatoMissione(id: number) {
    this.missioni.update((lista) =>
      lista.map((m) => (m.id === id ? { ...m, completata: !m.completata } : m))
    );

    this.http
      .patch<MissioneInterface>(`${this.baseUrl}/missioni/${id}/toggle-completata`, {})
      .subscribe({
        error: (err) => console.error('[NexusGuild] Errore toggle completata su backend:', err),
      });
  }

  rimuoviMissione(id: number) {
    this.missioni.update((prev) => prev.filter((m) => m.id !== id));

    this.http.delete(`${this.baseUrl}/missioni/${id}`).subscribe({
      error: (err) => console.error('[NexusGuild] Errore eliminazione missione su backend:', err),
    });
  }

  sincronizzaAlboCacciatori(erroreSimulato = false) {
    this.caricamentoInCorso.set(true);
    this.erroreRete.set(null);
    const endpoint = erroreSimulato
      ? 'https://jsonplaceholder.typicode.com/frequenza-interrotta-404'
      : 'https://jsonplaceholder.typicode.com/users';

    this.http.get<CacciatoreAlleatoInterface[]>(endpoint).subscribe({
      next: (dati) => {
        const conRanghi = dati.map((d) => ({ ...d, rango: Math.floor(Math.random() * 5) + 1 }));
        this.cacciatoriAlleati.update((prev) => [...prev, ...conRanghi]);
        this.caricamentoInCorso.set(false);
      },
      error: () => {
        this.erroreRete.set('Tempesta magnetica attiva: impossibile contattare le roccaforti esterne.');
        this.caricamentoInCorso.set(false);
      },
    });
  }

  // --- DATI DI FALLBACK LOCALI (Se Spring Boot non è ancora avviato) ---
  private caricaDatiFallback() {
    this.comandantiRegistrati.set([
      { nome: 'Comandante Valerius', ruolo: 'Gran Maestro di Gilda', livello: 85, roccaforte: 'Bastione d’Oriente' },
      { nome: 'Maestra Kaelen', ruolo: 'Cancelliera degli Arcani', livello: 78, roccaforte: 'Torre dei Saggi' },
    ]);
    this.utenteAutenticato.set(this.comandantiRegistrati()[0]);

    this.arruolati.set([
      { id: 1, name: 'Leanne Graham', username: '@Bret', email: 'Sincere@april.biz', address: { city: 'Gwenborough' }, company: { name: 'Romaguera-Crona' }, rango: 3 },
      { id: 2, name: 'Ervin Howell', username: '@Antonette', email: 'Shanna@melissa.tv', address: { city: 'Wisokyburgh' }, company: { name: 'Deckow-Crist' }, rango: 4 },
      { id: 3, name: 'Clementine Bauch', username: '@Samantha', email: 'Nathan@yesenia.net', address: { city: 'McKenziehaven' }, company: { name: 'Romaguera-Jacobson' }, rango: 4 }
    ]);

    this.cacciatoriAlleati.set([
      { id: 10, name: 'Varis Vento Grigio', username: '@varis', email: 'varis@realm.net', address: { city: 'Avamposto Ovest' }, company: { name: 'Compagnia del Corvo' }, rango: 4 },
      { id: 11, name: 'Lyra Ombra Chiama', username: '@lyra', email: 'lyra@night.org', address: { city: 'Torre Velata' }, company: { name: 'Guardiani della Notte' }, rango: 5 },
      { id: 12, name: 'Thorne Spada Spezzata', username: '@thorne', email: 'thorne@steel.com', address: { city: 'Roccaforte Sud' }, company: { name: 'Vanguard Reali' }, rango: 3 }
    ]);

    this.partyRegistrati.set([
      {
        id: 1,
        nomeParty: 'I Lupi della Notte',
        membri: ['Leanne Graham', 'Ervin Howell'],
        rangoMedio: 4,
        rangoMax: 4,
        dataCreazione: new Date('2026-10-15')
      }
    ]);

    this.missioni.set([
      {
        id: 101,
        titolo: 'Assalto al Drago di Ossidiana',
        regione: 'Picchi Cinerei del Nord',
        descrizione: 'Un antico drago corazzato ha distrutto le carovane reali. Richiesto team d’élite per sigillare la voragine vulcanica.',
        gradoPericolo: 5,
        ricompensaOro: 5400,
        completata: false,
        prioritaAlta: true,
        dataAssegnazione: new Date('2026-10-10'),
        tempoStimatoGiorni: 7,
        difficoltaBoss: 'Mitico',
        assegnata: true,
        squadraAssegnata: ['[Party] I Lupi della Notte'],
        mandante: 'Consiglio Reale',
      },
      {
        id: 102,
        titolo: 'Recupero del Tomo degli Abissi',
        regione: 'Catacombe di Smeraldo',
        descrizione: 'Gli arcani custodi richiedono il recupero di un tomo proibito sottratto da una setta di negromanti.',
        gradoPericolo: 3,
        ricompensaOro: 2100,
        completata: true,
        prioritaAlta: false,
        dataAssegnazione: new Date('2026-10-14'),
        tempoStimatoGiorni: 4,
        difficoltaBoss: 'Eroico',
        assegnata: true,
        squadraAssegnata: ['Clementine Bauch'],
        mandante: 'Arcani Custodi',
      }
    ]);
  }
}

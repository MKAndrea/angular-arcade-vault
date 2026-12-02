export interface MissioneInterface {
  id: number;
  titolo: string;
  regione: string;
  descrizione: string;
  gradoPericolo: number; // 1 a 5
  ricompensaOro: number;
  completata: boolean;
  prioritaAlta: boolean;
  dataAssegnazione: Date;
  tempoStimatoGiorni: number;
  difficoltaBoss: 'Normale' | 'Eroico' | 'Mitico';
  assegnata: boolean;
  squadraAssegnata: string[]; // Nomi dei cacciatori o nome del party assegnato
  mandante: string;
}

export interface CacciatoreAlleatoInterface {
  id: number;
  name: string;
  username: string;
  email: string;
  address: {
    city: string;
  };
  company: {
    name: string;
  };
  rango?: number; // 1 a 5, utile per calcolare il rango del party
}

export interface PartyInterface {
  id: number;
  nomeParty: string;
  membri: string[]; // Nomi dei cacciatori nel party
  rangoMedio: number;
  rangoMax: number;
  dataCreazione: Date;
}

export interface ComandanteInterface {
  nome: string;
  ruolo: string;
  livello: number;
  roccaforte: string;
}

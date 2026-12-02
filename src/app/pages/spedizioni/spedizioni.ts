import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CardMissione } from '../../components/card-missione/card-missione';
import { GildaService } from '../../services/gilda.service';
import { MissioneInterface } from '../../types/missione';

@Component({
  imports: [CardMissione, FormsModule],
  selector: 'app-spedizioni',
  templateUrl: './spedizioni.html',
})
export class Spedizioni {
  nascondiCompletate = false;
  chiaveRicerca = '';
  filtroDifficolta = 'TUTTE';

  gildaService = inject(GildaService);

  ritiraMissione(missione: MissioneInterface) {
    this.gildaService.rimuoviMissione(missione.id);
  }

  invertiEsito(id: number) {
    this.gildaService.cambiaStatoMissione(id);
  }

  azzeraFiltri() {
    this.chiaveRicerca = '';
    this.nascondiCompletate = false;
    this.filtroDifficolta = 'TUTTE';
  }
}

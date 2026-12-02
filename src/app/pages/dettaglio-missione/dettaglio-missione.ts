import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GradoPericoloPipe } from '../../pipes/grado-pericolo.pipe';
import { GildaService } from '../../services/gilda.service';
import { MissioneInterface } from '../../types/missione';

@Component({
  imports: [RouterLink, CurrencyPipe, DatePipe, GradoPericoloPipe],
  selector: 'app-dettaglio-missione',
  templateUrl: './dettaglio-missione.html',
})
export class DettaglioMissione {
  readonly id = input.required<number>();
  gildaService = inject(GildaService);

  get missione(): MissioneInterface | undefined {
    return this.gildaService.getMissione(this.id());
  }
}

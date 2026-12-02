import { CurrencyPipe } from '@angular/common';
import { Component, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuraEpicaDirective } from '../../directives/aura-epica.directive';
import { GradoPericoloPipe } from '../../pipes/grado-pericolo.pipe';
import { GildaService } from '../../services/gilda.service';
import { MissioneInterface, PartyInterface } from '../../types/missione';

@Component({
  imports: [RouterLink, CurrencyPipe, GradoPericoloPipe, AuraEpicaDirective],
  selector: 'app-card-missione',
  templateUrl: './card-missione.html',
})
export class CardMissione {
  missione = input.required<MissioneInterface>();
  congedata = output<MissioneInterface>();
  esitoAggiornato = output<number>();

  gildaService = inject(GildaService);

  mostraModaleAssegnazione = false;
  alleatiSelezionati: string[] = [];

  abbandona() {
    this.congedata.emit(this.missione());
  }

  aggiornaEsito() {
    this.esitoAggiornato.emit(this.missione().id);
  }

  apriAssegnazione() {
    this.alleatiSelezionati = [...this.missione().squadraAssegnata];
    this.mostraModaleAssegnazione = true;
  }

  chiudiModale() {
    this.mostraModaleAssegnazione = false;
  }

  toggleAlleato(nome: string) {
    if (this.alleatiSelezionati.includes(nome)) {
      this.alleatiSelezionati = this.alleatiSelezionati.filter((n) => n !== nome);
    } else {
      this.alleatiSelezionati = [...this.alleatiSelezionati, nome];
    }
  }

  selezionaPartyIntero(party: PartyInterface) {
    const etichettaParty = `[Party] ${party.nomeParty} (Rango ${party.rangoMedio})`;
    this.gildaService.assegnaMissioneASquadra(this.missione().id, [etichettaParty, ...party.membri]);
    this.mostraModaleAssegnazione = false;
  }

  confermaAssegnazioneSingoli() {
    if (this.alleatiSelezionati.length === 0) {
      alert('Seleziona almeno un alleato arruolato!');
      return;
    }
    this.gildaService.assegnaMissioneASquadra(this.missione().id, this.alleatiSelezionati);
    this.mostraModaleAssegnazione = false;
  }

  assegnaSquadraCasuale() {
    const arruolati = this.gildaService.arruolati$();
    if (arruolati.length > 0) {
      const quanti = Math.min(arruolati.length, 3);
      const copia = [...arruolati];
      const scelta: string[] = [];
      while (scelta.length < quanti && copia.length > 0) {
        const index = Math.floor(Math.random() * copia.length);
        scelta.push(copia.splice(index, 1)[0].name);
      }
      this.gildaService.assegnaMissioneASquadra(this.missione().id, scelta);
    } else {
      this.gildaService.assegnaMissioneASquadra(this.missione().id, ['Pattuglia Errante (Auto)']);
    }
    this.mostraModaleAssegnazione = false;
  }

  rilascia() {
    this.gildaService.rilasciaMissione(this.missione().id);
  }
}

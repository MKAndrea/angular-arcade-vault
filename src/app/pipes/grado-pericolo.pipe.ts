import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'gradoPericolo',
})
export class GradoPericoloPipe implements PipeTransform {
  transform(livello: number, mostraStelle = true): string {
    const ranghi: Record<number, string> = {
      1: 'Rango D • Ricognizione',
      2: 'Rango C • Scorta Avamposto',
      3: 'Rango B • Incursione Pericolosa',
      4: 'Rango A • Assedio Fortezza',
      5: 'Rango S • Calamità del Reame',
    };

    const etichetta = ranghi[livello] ?? 'Rango Ignoto';
    if (!mostraStelle) return etichetta;

    const stelle = '★'.repeat(Math.max(1, Math.min(5, livello)));
    return `${etichetta} (${stelle})`;
  }
}

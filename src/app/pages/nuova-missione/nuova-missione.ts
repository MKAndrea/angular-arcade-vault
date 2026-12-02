import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { GildaService } from '../../services/gilda.service';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-nuova-missione',
  templateUrl: './nuova-missione.html',
})
export class NuovaMissione {
  private readonly fb = inject(FormBuilder);
  readonly gildaService = inject(GildaService);
  private readonly router = inject(Router);

  readonly contrattoForm = this.fb.nonNullable.group({
    titolo: ['', [Validators.required, Validators.minLength(5)]],
    regione: ['', [Validators.required, Validators.minLength(3)]],
    mandante: ['Consiglio Reale', [Validators.required]],
    descrizione: ['', [Validators.required, Validators.minLength(15)]],
    gradoPericolo: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
    ricompensaOro: [1500, [Validators.required, Validators.min(100)]],
    tempoStimatoGiorni: [5, [Validators.required, Validators.min(1)]],
    difficoltaBoss: ['Eroico' as 'Normale' | 'Eroico' | 'Mitico', [Validators.required]],
    prioritaAlta: [false],
  });

  pubblicaContratto() {
    if (this.contrattoForm.invalid) {
      this.contrattoForm.markAllAsTouched();
      return;
    }

    const dati = this.contrattoForm.getRawValue();
    this.gildaService.aggiungiMissione({
      ...dati,
      completata: false,
      dataAssegnazione: new Date(),
    });
    this.router.navigate(['/']);
  }
}

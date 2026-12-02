import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { GildaService } from '../../services/gilda.service';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-sala-gilda',
  templateUrl: './sala-gilda.html',
})
export class SalaGilda {
  readonly gildaService = inject(GildaService);
  private readonly fb = inject(FormBuilder);

  messaggioErrore: string | null = null;
  messaggioSuccesso: string | null = null;

  readonly registraForm = this.fb.nonNullable.group({
    nome: ['', [Validators.required, Validators.minLength(3)]],
    ruolo: ['', [Validators.required, Validators.minLength(3)]],
    livello: [70, [Validators.required, Validators.min(50), Validators.max(100)]], // Controllo livello minimo 50 per essere comandante
    roccaforte: ['', [Validators.required, Validators.minLength(3)]],
    chiaveSegreta: ['', [Validators.required]] // Controllo chiave di sicurezza segreta
  });

  aggiungiComandante() {
    this.messaggioErrore = null;
    this.messaggioSuccesso = null;

    if (this.registraForm.invalid) {
      this.registraForm.markAllAsTouched();
      return;
    }

    const val = this.registraForm.getRawValue();

    // Controllo di sicurezza segreto della Gilda
    if (val.chiaveSegreta.trim() !== 'nexus-gilda') {
      this.messaggioErrore = 'Chiave Segreta del Bastione errata! Solo i membri con il codice autorizzato possono registrarsi come Comandanti.';
      return;
    }

    // Controllo sul grado di potere minimo
    if (val.livello < 50) {
      this.messaggioErrore = 'Grado di Potere insufficiente: un Comandante del Bastione deve avere almeno livello 50!';
      return;
    }

    this.gildaService.registraNuovoComandante({
      nome: val.nome,
      ruolo: val.ruolo,
      livello: val.livello,
      roccaforte: val.roccaforte
    });

    this.messaggioSuccesso = `Ufficiale ${val.nome} registrato e autenticato con successo nel Consiglio!`;
    this.registraForm.reset({
      nome: '',
      ruolo: '',
      livello: 70,
      roccaforte: '',
      chiaveSegreta: ''
    });
  }
}

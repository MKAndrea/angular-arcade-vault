import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { GildaService } from '../../services/gilda.service';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-albo-cacciatori',
  templateUrl: './albo-cacciatori.html',
})
export class AlboCacciatori implements OnInit {
  readonly gildaService = inject(GildaService);
  private readonly fb = inject(FormBuilder);

  mostraFormAggiunta = false;
  membriSelezionati: string[] = [];

  readonly nuovoMercenarioForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    username: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    city: ['', [Validators.required, Validators.minLength(2)]],
    companyName: ['', [Validators.required, Validators.minLength(2)]],
    rango: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
  });

  readonly partyForm = this.fb.nonNullable.group({
    nomeParty: ['', [Validators.required, Validators.minLength(3)]],
  });

  ngOnInit() {
    if (this.gildaService.cacciatoriAlleati().length === 0) {
      this.gildaService.sincronizzaAlboCacciatori();
    }
  }

  attivaFormAggiunta() {
    this.mostraFormAggiunta = !this.mostraFormAggiunta;
  }

  registraMercenario() {
    if (this.nuovoMercenarioForm.invalid) {
      this.nuovoMercenarioForm.markAllAsTouched();
      return;
    }

    const val = this.nuovoMercenarioForm.getRawValue();
    this.gildaService.aggiungiCacciatoreEsterno({
      name: val.name,
      username: val.username.startsWith('@') ? val.username : '@' + val.username,
      email: val.email,
      address: { city: val.city },
      company: { name: val.companyName },
      rango: val.rango
    });

    this.nuovoMercenarioForm.reset({
      name: '',
      username: '',
      email: '',
      city: '',
      companyName: '',
      rango: 3
    });
    this.mostraFormAggiunta = false;
  }

  toggleMembroParty(nome: string) {
    if (this.membriSelezionati.includes(nome)) {
      this.membriSelezionati = this.membriSelezionati.filter(n => n !== nome);
    } else {
      this.membriSelezionati = [...this.membriSelezionati, nome];
    }
  }

  generaParty() {
    if (this.partyForm.invalid || this.membriSelezionati.length === 0) {
      alert('Inserisci un nome per il party e seleziona almeno un membro!');
      return;
    }

    const nomeParty = this.partyForm.getRawValue().nomeParty;
    this.gildaService.creaParty(nomeParty, this.membriSelezionati);

    this.partyForm.reset({ nomeParty: '' });
    this.membriSelezionati = [];
  }
}

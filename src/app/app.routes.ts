import { Routes } from '@angular/router';
import { Spedizioni } from './pages/spedizioni/spedizioni';
import { NuovaMissione } from './pages/nuova-missione/nuova-missione';
import { DettaglioMissione } from './pages/dettaglio-missione/dettaglio-missione';
import { AlboCacciatori } from './pages/albo-cacciatori/albo-cacciatori';
import { SalaGilda } from './pages/sala-gilda/sala-gilda';
import { AuthGuard } from './guards/auth.guard';
import { NotFound } from './pages/not-found/not-found';

export const routes: Routes = [
  { path: '', component: Spedizioni },
  { path: 'missione/:id', component: DettaglioMissione },
  { path: 'pubblica-incarico', component: NuovaMissione, canActivate: [AuthGuard] },
  { path: 'albo-cacciatori', component: AlboCacciatori },
  { path: 'sala-gilda', component: SalaGilda },
  { path: '**', component: NotFound },
];

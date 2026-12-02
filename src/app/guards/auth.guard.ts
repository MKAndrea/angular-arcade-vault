import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { GildaService } from '../services/gilda.service';

export const AuthGuard: CanActivateFn = () => {
  const gildaService = inject(GildaService);
  const router = inject(Router);

  if (gildaService.utenteAutenticato()) {
    return true;
  }

  alert('Accesso Negato: Devi autenticarti come Comandante nella Sala Gilda per pubblicare nuovi contratti!');
  router.navigate(['/sala-gilda']);
  return false;
};

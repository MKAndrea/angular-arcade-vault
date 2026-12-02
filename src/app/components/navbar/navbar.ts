import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { GildaService } from '../../services/gilda.service';

@Component({
  imports: [RouterLink, RouterLinkActive, CurrencyPipe],
  selector: 'app-navbar',
  templateUrl: './navbar.html',
})
export class Navbar {
  gildaService = inject(GildaService);
}

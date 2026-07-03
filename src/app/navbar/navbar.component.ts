import { Component, Input } from '@angular/core';
import { CommonModule }      from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule }       from '@angular/forms';
import { AuthService }       from '../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './navbar.component.html',
  styleUrl:    './navbar.component.css'
})
export class NavbarComponent {
  @Input() mostrarPesquisa = false;
  termoPesquisa = '';

  constructor(public auth: AuthService) {}

  get primeiroNome(): string {
    return this.auth.getUsuario()?.usuario_nome?.split(' ')[0] || '';
  }

  onPesquisa(): void {
    window.dispatchEvent(new CustomEvent('mt-pesquisa', { detail: this.termoPesquisa }));
  }
}

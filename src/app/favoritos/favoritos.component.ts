import { Component, OnInit } from '@angular/core';
import { CommonModule }       from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { AuthService }        from '../services/auth.service';
import { FavoritosService, MangaFavorito } from '../services/favoritos.service';
import { NavbarComponent }    from '../navbar/navbar.component';

@Component({
  selector: 'app-favoritos',
  standalone: true,
  imports: [CommonModule, RouterLink, NavbarComponent],
  templateUrl: './favoritos.component.html',
  styleUrl:    './favoritos.component.css'
})
export class FavoritosComponent implements OnInit {
  favoritos:  MangaFavorito[] = [];
  carregando  = true;
  removendo: number | null = null;

  get nomeUsuario(): string {
    return this.auth.getUsuario()?.usuario_nome?.split(' ')[0] || 'Leitor';
  }

  constructor(
    private auth:       AuthService,
    private favService: FavoritosService,
    private router:     Router
  ) {}

  lerManga(titulo: string): void {
    this.router.navigate(['/leitor'], { queryParams: { titulo } });
  }

  ngOnInit(): void {
    // Sempre carrega do localStorage primeiro (funciona sem backend)
    this.favoritos  = this.favService.listarLocal();
    this.carregando = false;

    // Se estiver logado e com backend, sincroniza com a API
    if (this.auth.isLoggedIn()) {
      const uid = this.auth.getUsuario()?.usuario_id;
      if (uid) {
        this.favService.listarAPI(uid).subscribe({
          next: data => { this.favoritos = data; }
          // Se a API falhar, já tem os dados locais — não faz nada
        });
      }
    }
  }

  remover(mangaId: number): void {
    this.removendo = mangaId;

    // Remove do localStorage imediatamente
    this.favService.removerLocal(mangaId);
    this.favoritos = this.favoritos.filter(f => f.manga_id !== mangaId);
    this.removendo = null;

    // Tenta remover da API também (se logado)
    if (this.auth.isLoggedIn()) {
      const uid = this.auth.getUsuario()?.usuario_id;
      if (uid) {
        this.favService.removerAPI(uid, mangaId).subscribe();
      }
    }
  }
}

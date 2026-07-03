import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule }                  from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NavbarComponent }               from '../navbar/navbar.component';
import { FavoritosService }              from '../services/favoritos.service';

export interface Manga {
  manga_id:        number;
  manga_titulo:    string;
  manga_autor:     string;
  manga_capa_url:  string;
  manga_categoria: string;
}

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, RouterLink, NavbarComponent],
  templateUrl: './catalogo.component.html',
  styleUrl:    './catalogo.component.css'
})
export class CatalogoComponent implements OnInit, OnDestroy {

  slides = [
    { img: 'assets/One piece.jpg',              label: '#1 One Piece'      },
    { img: 'assets/Jujutsu.jpg',                label: '#2 Jujutsu Kaisen' },
    { img: 'assets/Chainsaw_Man_Volume_1.webp', label: '#3 Chainsaw Man'   },
  ];

  todosMangas: Manga[] = [
    { manga_id: 1, manga_titulo: 'One Piece',     manga_autor: 'Eiichiro Oda',      manga_capa_url: 'assets/One piece.jpg',              manga_categoria: 'Shonen' },
    { manga_id: 2, manga_titulo: 'Naruto',         manga_autor: 'Masashi Kishimoto', manga_capa_url: 'https://m.media-amazon.com/images/I/711MNMCnxRL._AC_UF1000,1000_QL80_.jpg', manga_categoria: 'Shonen' },
    { manga_id: 3, manga_titulo: 'Solo Leveling',  manga_autor: 'Chugong',           manga_capa_url: 'https://img.assinaja.com/assets/tZ/099/img/665002_520x520.png',              manga_categoria: 'Ação'   },
    { manga_id: 4, manga_titulo: 'Berserk',        manga_autor: 'Kentaro Miura',     manga_capa_url: 'https://img.assinaja.com/assets/tZ/004/img/165362_520x520.jpg',              manga_categoria: 'Seinen' },
    { manga_id: 5, manga_titulo: 'Jujutsu Kaisen', manga_autor: 'Gege Akutami',     manga_capa_url: 'assets/Jujutsu.jpg',                manga_categoria: 'Shonen' },
    { manga_id: 6, manga_titulo: 'Chainsaw Man',   manga_autor: 'Tatsuki Fujimoto', manga_capa_url: 'assets/Chainsaw_Man_Volume_1.webp', manga_categoria: 'Seinen' },
    { manga_id: 7, manga_titulo: 'Gachiakuta',     manga_autor: 'Hiroshi Seko',     manga_capa_url: 'assets/Gachi.jpg',                  manga_categoria: 'Ação'   },
    { manga_id: 8, manga_titulo: 'Dragon Ball',    manga_autor: 'Akira Toriyama',   manga_capa_url: 'https://img.assinaja.com/assets/tZ/004/img/254014_520x520.jpg',              manga_categoria: 'Shonen' },
  ];

  listaExibida: Manga[] = [];
  favoritosIds = new Set<number>();
  private pesquisaHandler!: EventListener;

  constructor(
    private route:      ActivatedRoute,
    private router:     Router,
    private favService: FavoritosService
  ) {}

  lerManga(titulo: string): void {
    this.router.navigate(['/leitor'], { queryParams: { titulo } });
  }

  ngOnInit(): void {
    // Carrega IDs favoritos do localStorage
    this.favoritosIds = this.favService.getIdsLocal();

    // Filtra por query param (?cat=...)
    this.route.queryParams.subscribe(params => {
      this.filtrar(params['cat'], '');
    });

    // Escuta pesquisa da navbar
    this.pesquisaHandler = (e: Event) => {
      const termo = (e as CustomEvent).detail as string;
      this.filtrar(this.route.snapshot.queryParams['cat'], termo);
    };
    window.addEventListener('mt-pesquisa', this.pesquisaHandler);
  }

  ngOnDestroy(): void {
    window.removeEventListener('mt-pesquisa', this.pesquisaHandler);
  }

  filtrar(categoria?: string, busca = ''): void {
    this.listaExibida = this.todosMangas.filter(m => {
      const catOk   = !categoria || m.manga_categoria === categoria;
      const buscaOk = !busca
        || m.manga_titulo.toLowerCase().includes(busca.toLowerCase())
        || m.manga_autor.toLowerCase().includes(busca.toLowerCase());
      return catOk && buscaOk;
    });
  }

  isFav(id: number): boolean { return this.favoritosIds.has(id); }

  toggleFav(manga: Manga): void {
    if (this.isFav(manga.manga_id)) {
      this.favoritosIds.delete(manga.manga_id);
      this.favService.removerLocal(manga.manga_id);
    } else {
      this.favoritosIds.add(manga.manga_id);
      this.favService.adicionarLocal(manga);
    }
    // Recria o Set para o Angular detectar mudança
    this.favoritosIds = new Set(this.favoritosIds);
  }
}

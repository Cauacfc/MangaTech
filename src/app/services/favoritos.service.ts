import { Injectable }  from '@angular/core';
import { HttpClient }  from '@angular/common/http';
import { Observable }  from 'rxjs';
import { environment } from '../../environments/environment';
import { Manga }       from '../catalogo/catalogo.component';

export interface MangaFavorito extends Manga {
  favorito_data_adicao?: string;
}

const FAV_KEY = 'mt_favoritos_dados';

@Injectable({ providedIn: 'root' })
export class FavoritosService {
  constructor(private http: HttpClient) {}

  /* ── API (com backend) ── */
  listarAPI(usuarioId: number): Observable<MangaFavorito[]> {
    return this.http.get<MangaFavorito[]>(`${environment.apiUrl}/favoritos/${usuarioId}`);
  }
  adicionarAPI(usuarioId: number, mangaId: number): Observable<any> {
    return this.http.post(`${environment.apiUrl}/favoritos`, { usuario_id: usuarioId, manga_id: mangaId });
  }
  removerAPI(usuarioId: number, mangaId: number): Observable<any> {
    return this.http.delete(`${environment.apiUrl}/favoritos/${usuarioId}/${mangaId}`);
  }

  /* ── localStorage (sem backend) ── */
  listarLocal(): MangaFavorito[] {
    try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); }
    catch { return []; }
  }

  adicionarLocal(manga: Manga): void {
    const lista = this.listarLocal();
    if (!lista.find(m => m.manga_id === manga.manga_id)) {
      lista.push({ ...manga, favorito_data_adicao: new Date().toISOString() });
      localStorage.setItem(FAV_KEY, JSON.stringify(lista));
    }
  }

  removerLocal(mangaId: number): void {
    const lista = this.listarLocal().filter(m => m.manga_id !== mangaId);
    localStorage.setItem(FAV_KEY, JSON.stringify(lista));
  }

  getIdsLocal(): Set<number> {
    return new Set(this.listarLocal().map(m => m.manga_id));
  }
}

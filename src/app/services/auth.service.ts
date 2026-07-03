import { Injectable }       from '@angular/core';
import { HttpClient }       from '@angular/common/http';
import { Router }           from '@angular/router';
import { Observable, tap }  from 'rxjs';
import { environment }      from '../../environments/environment';

export interface Usuario {
  usuario_id:    number;
  usuario_nome:  string;
  usuario_email: string;
}

export interface AuthResposta {
  mensagem: string;
  token:    string;
  usuario:  Usuario;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private TOKEN_KEY = 'mt_token';
  private USER_KEY  = 'mt_usuario';

  constructor(private http: HttpClient, private router: Router) {}

  login(email: string, senha: string): Observable<AuthResposta> {
    return this.http
      .post<AuthResposta>(`${environment.apiUrl}/auth/login`, {
        usuario_email: email, usuario_senha: senha
      })
      .pipe(tap(res => this.salvar(res)));
  }

  cadastro(nome: string, email: string, senha: string): Observable<AuthResposta> {
    return this.http
      .post<AuthResposta>(`${environment.apiUrl}/auth/cadastro`, {
        usuario_nome: nome, usuario_email: email, usuario_senha: senha
      })
      .pipe(tap(res => this.salvar(res)));
  }

  private salvar(res: AuthResposta): void {
    localStorage.setItem(this.TOKEN_KEY,    res.token);
    localStorage.setItem(this.USER_KEY,     JSON.stringify(res.usuario));
    localStorage.setItem('mt_usuario_id',   String(res.usuario.usuario_id));
    localStorage.setItem('mt_usuario_nome', res.usuario.usuario_nome);
  }

  salvarLocal(usuario: Usuario, token: string): void {
    localStorage.setItem(this.TOKEN_KEY,    token);
    localStorage.setItem(this.USER_KEY,     JSON.stringify(usuario));
    localStorage.setItem('mt_usuario_id',   String(usuario.usuario_id));
    localStorage.setItem('mt_usuario_nome', usuario.usuario_nome);
  }

  logout(): void {
    [this.TOKEN_KEY, this.USER_KEY, 'mt_usuario_id', 'mt_usuario_nome']
      .forEach(k => localStorage.removeItem(k));
    this.router.navigate(['/login']);
  }

  getToken(): string | null    { return localStorage.getItem(this.TOKEN_KEY); }
  isLoggedIn(): boolean        { return !!this.getToken(); }
  getUsuario(): Usuario | null {
    const u = localStorage.getItem(this.USER_KEY);
    return u ? JSON.parse(u) : null;
  }
}

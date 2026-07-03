import { Routes }             from '@angular/router';
import { CatalogoComponent }  from './catalogo/catalogo.component';
import { LoginComponent }     from './auth/login/login.component';
import { CadastroComponent }  from './auth/cadastro/cadastro.component';
import { FavoritosComponent } from './favoritos/favoritos.component';
import { LeitorComponent }    from './leitor/leitor.component';
import { authGuard }          from './guards/auth.guard';

export const routes: Routes = [
  { path: '',          redirectTo: 'catalogo', pathMatch: 'full' },
  { path: 'catalogo',  component: CatalogoComponent },
  { path: 'leitor',    component: LeitorComponent },
  { path: 'login',     component: LoginComponent },
  { path: 'cadastro',  component: CadastroComponent },
  { path: 'favoritos', component: FavoritosComponent, canActivate: [authGuard] },
  { path: '**',        redirectTo: 'catalogo' },
];

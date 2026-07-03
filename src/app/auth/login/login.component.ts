import { Component }                         from '@angular/core';
import { CommonModule }                        from '@angular/common';
import { ReactiveFormsModule, FormBuilder,
         FormGroup, Validators }               from '@angular/forms';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { AuthService }                         from '../../services/auth.service';
import { NavbarComponent }                     from '../../navbar/navbar.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, NavbarComponent],
  templateUrl: './login.component.html',
  styleUrl:    './login.component.css'
})
export class LoginComponent {
  form: FormGroup;
  carregando = false;
  erroApi    = '';
  verSenha   = false;

  constructor(
    private fb:     FormBuilder,
    private auth:   AuthService,
    private router: Router,
    private route:  ActivatedRoute
  ) {
    if (this.auth.isLoggedIn()) this.router.navigate(['/catalogo']);
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      senha: ['', Validators.required],
    });
  }

  get f() { return this.form.controls; }

  onSubmit(): void {
    this.erroApi = '';
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.carregando = true;
    const { email, senha } = this.form.value;

    this.auth.login(email, senha).subscribe({
      next: () => {
        const redirect = this.route.snapshot.queryParams['redirect'] || '/catalogo';
        this.router.navigateByUrl(redirect);
      },
      error: () => this.loginLocal(email, senha)
    });
  }

  private loginLocal(email: string, senha: string): void {
    const usuarios: any[] = JSON.parse(localStorage.getItem('mt_usuarios_local') || '[]');
    const usuario = usuarios.find((u: any) => u.email === email && u.senha === senha);

    if (!usuario) {
      this.erroApi    = 'E-mail ou senha incorretos.';
      this.carregando = false;
      return;
    }

    const token = btoa(JSON.stringify({ id: usuario.usuario_id }));
    this.auth.salvarLocal(
      { usuario_id: usuario.usuario_id, usuario_nome: usuario.usuario_nome, usuario_email: email },
      token
    );
    const redirect = this.route.snapshot.queryParams['redirect'] || '/catalogo';
    this.router.navigateByUrl(redirect);
  }
}

import { Component }                        from '@angular/core';
import { CommonModule }                       from '@angular/common';
import { ReactiveFormsModule, FormBuilder,
         FormGroup, Validators,
         AbstractControl, ValidationErrors }  from '@angular/forms';
import { RouterLink, Router }                from '@angular/router';
import { AuthService }                        from '../../services/auth.service';
import { NavbarComponent }                    from '../../navbar/navbar.component';

function senhaForte(c: AbstractControl): ValidationErrors | null {
  const v = c.value || '';
  if (v.length < 8)                        return { fraca: true };
  if (!/[A-Z]/.test(v))                    return { fraca: true };
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(v))  return { fraca: true };
  return null;
}

function nomeValido(c: AbstractControl): ValidationErrors | null {
  return /^[A-ZÀ-Ÿ]/.test((c.value || '').trim()) ? null : { invalido: true };
}

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, NavbarComponent],
  templateUrl: './cadastro.component.html',
  styleUrl:    './cadastro.component.css'
})
export class CadastroComponent {
  form: FormGroup;
  carregando  = false;
  sucesso     = false;
  erroApi     = '';
  forcaPontos = 0;
  forcaTexto  = '';
  verSenha    = false;

  constructor(
    private fb:     FormBuilder,
    private auth:   AuthService,
    private router: Router
  ) {
    if (this.auth.isLoggedIn()) this.router.navigate(['/catalogo']);
    this.form = this.fb.group({
      nome:  ['', [Validators.required, nomeValido]],
      email: ['', [Validators.required, Validators.email]],
      senha: ['', [Validators.required, senhaForte]],
    });
  }

  get f() { return this.form.controls; }

  atualizarForca(): void {
    const s = this.f['senha'].value || '';
    let p = 0;
    if (s.length >= 8)  p++;
    if (s.length >= 12) p++;
    if (/[A-Z]/.test(s)) p++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(s)) p++;
    this.forcaPontos = p;
    this.forcaTexto  = ['', 'Fraca', 'Razoável', 'Boa', 'Forte'][p] || '';
  }

  classeForca(barra: number): string {
    if (this.forcaPontos < barra) return '';
    return this.forcaPontos <= 1 ? 'fraca' : this.forcaPontos <= 2 ? 'media' : 'forte';
  }

  onSubmit(): void {
    this.erroApi = '';
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.carregando = true;
    const { nome, email, senha } = this.form.value;

    this.auth.cadastro(nome.trim(), email, senha).subscribe({
      next: () => {
        this.sucesso    = true;
        this.carregando = false;
        setTimeout(() => this.router.navigate(['/catalogo']), 1500);
      },
      error: () => this.salvarLocal(nome.trim(), email, senha)
    });
  }

  private salvarLocal(nome: string, email: string, senha: string): void {
    const usuarios: any[] = JSON.parse(localStorage.getItem('mt_usuarios_local') || '[]');

    if (usuarios.find((u: any) => u.email === email)) {
      this.erroApi    = 'Este e-mail já está cadastrado.';
      this.carregando = false;
      return;
    }

    const novoUsuario = { usuario_id: Date.now(), usuario_nome: nome, email, senha };
    usuarios.push(novoUsuario);
    localStorage.setItem('mt_usuarios_local', JSON.stringify(usuarios));

    const token = btoa(JSON.stringify({ id: novoUsuario.usuario_id }));
    this.auth.salvarLocal(
      { usuario_id: novoUsuario.usuario_id, usuario_nome: nome, usuario_email: email },
      token
    );

    this.sucesso    = true;
    this.carregando = false;
    setTimeout(() => this.router.navigate(['/catalogo']), 1500);
  }
}

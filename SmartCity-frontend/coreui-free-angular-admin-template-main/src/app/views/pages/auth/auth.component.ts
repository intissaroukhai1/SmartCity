import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { trigger, transition, style, animate } from '@angular/animations';
import { AuthService } from '../../../services/auth.service';

type AuthTab = 'login' | 'register';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth.component.html',
  styleUrls: ['./auth.component.scss'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-6px)' }),
        animate('220ms cubic-bezier(0.4,0,0.2,1)', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('180ms cubic-bezier(0.4,0,0.2,1)', style({ opacity: 0, transform: 'translateY(-6px)' }))
      ])
    ]),
    trigger('slideIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(12px)' }),
        animate('280ms cubic-bezier(0.34,1.56,0.64,1)', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('180ms cubic-bezier(0.4,0,0.2,1)', style({ opacity: 0, transform: 'translateY(12px)' }))
      ])
    ])
  ]
})
export class AuthComponent {
  private authService = inject(AuthService);
  private http        = inject(HttpClient);
  private router      = inject(Router);

  activeTab: AuthTab = 'login';
  errorMessage   = '';
  successMessage = '';

  loginData = { email: '', motDePasse: '' };

  registerData = { nom: '', email: '', motDePasse: '', role: 'Citizen' };

  loginErrors: Record<'email' | 'motDePasse', string> = { email: '', motDePasse: '' };
  registerErrors: Record<'nom' | 'email' | 'motDePasse', string> = { nom: '', email: '', motDePasse: '' };

  loginTouched: Record<'email' | 'motDePasse', boolean> = { email: false, motDePasse: false };
  registerTouched: Record<'nom' | 'email' | 'motDePasse', boolean> = { nom: false, email: false, motDePasse: false };

  get hasLoginErrors():    boolean { return Object.values(this.loginErrors).some(Boolean); }
  get hasRegisterErrors(): boolean { return Object.values(this.registerErrors).some(Boolean); }

  switchTab(tab: AuthTab): void {
    this.activeTab     = tab;
    this.errorMessage  = '';
    this.successMessage = '';
  }

  onLoginFieldBlur(field: 'email' | 'motDePasse'): void {
    this.loginTouched[field] = true;
    this.validateLoginField(field);
  }

  onRegisterFieldBlur(field: 'nom' | 'email' | 'motDePasse'): void {
    this.registerTouched[field] = true;
    this.validateRegisterField(field);
  }

  validateLoginField(field: 'email' | 'motDePasse'): void {
    if (field === 'email') {
      if (!this.loginData.email.trim())               this.loginErrors.email = 'Email obligatoire.';
      else if (!this.isValidEmail(this.loginData.email)) this.loginErrors.email = 'Format email invalide.';
      else                                             this.loginErrors.email = '';
    }
    if (field === 'motDePasse') {
      if (!this.loginData.motDePasse.trim())           this.loginErrors.motDePasse = 'Mot de passe obligatoire.';
      else if (this.loginData.motDePasse.length < 6)  this.loginErrors.motDePasse = 'Minimum 6 caractères.';
      else                                             this.loginErrors.motDePasse = '';
    }
  }

  validateRegisterField(field: 'nom' | 'email' | 'motDePasse'): void {
    if (field === 'nom') {
      if (!this.registerData.nom.trim())                   this.registerErrors.nom = 'Nom obligatoire.';
      else if (this.registerData.nom.trim().length < 3)    this.registerErrors.nom = 'Au moins 3 caractères.';
      else                                                  this.registerErrors.nom = '';
    }
    if (field === 'email') {
      if (!this.registerData.email.trim())                  this.registerErrors.email = 'Email obligatoire.';
      else if (!this.isValidEmail(this.registerData.email)) this.registerErrors.email = 'Format email invalide.';
      else                                                  this.registerErrors.email = '';
    }
    if (field === 'motDePasse') {
      if (!this.registerData.motDePasse.trim())             this.registerErrors.motDePasse = 'Mot de passe obligatoire.';
      else if (this.registerData.motDePasse.length < 6)    this.registerErrors.motDePasse = 'Minimum 6 caractères.';
      else                                                  this.registerErrors.motDePasse = '';
    }
  }

  validateLoginForm(): boolean {
    this.loginTouched.email = this.loginTouched.motDePasse = true;
    this.validateLoginField('email');
    this.validateLoginField('motDePasse');
    return !this.hasLoginErrors;
  }

  validateRegisterForm(): boolean {
    this.registerTouched.nom = this.registerTouched.email = this.registerTouched.motDePasse = true;
    this.validateRegisterField('nom');
    this.validateRegisterField('email');
    this.validateRegisterField('motDePasse');
    return !this.hasRegisterErrors;
  }

  login(): void {
    this.errorMessage = this.successMessage = '';
    if (!this.validateLoginForm()) return;

    this.authService.login(this.loginData).subscribe({
      next: () => this.router.navigate(['/admin/dashboard']),
      error: () => { this.errorMessage = 'Email ou mot de passe invalide.'; }
    });
  }

  register(): void {
    this.errorMessage = this.successMessage = '';
    if (!this.validateRegisterForm()) return;

    this.http.post('https://localhost:7239/api/Auth/register', this.registerData).subscribe({
      next: () => {
        this.successMessage      = 'Inscription réussie. Connectez-vous maintenant.';
        this.activeTab           = 'login';
        this.loginData.email     = this.registerData.email;
        this.loginData.motDePasse = '';
        this.registerData        = { nom: '', email: '', motDePasse: '', role: 'Citizen' };
        this.registerErrors      = { nom: '', email: '', motDePasse: '' };
        this.registerTouched     = { nom: false, email: false, motDePasse: false };
      },
      error: (err) => {
        this.errorMessage = err?.error?.message || 'Erreur lors de l\'inscription.';
      }
    });
  }

  getPasswordStrength(password: string): 'weak' | 'medium' | 'strong' {
    if (!password || password.length < 6) return 'weak';
    const score = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter(r => r.test(password)).length;
    if (password.length >= 8 && score >= 3) return 'strong';
    if (password.length >= 6 && score >= 2) return 'medium';
    return 'weak';
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}
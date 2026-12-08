import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { FeedbackComponent } from '../../../shared/components/feedback/feedback.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, FeedbackComponent, LoaderComponent],
  template: `
    <main class="min-h-screen bg-[#F8FAFC] p-4 sm:p-8 flex items-center justify-center">
      <div class="grid w-full max-w-6xl overflow-hidden rounded-[28px] bg-white shadow-xl shadow-slate-200/60 lg:grid-cols-2">

        <section class="relative hidden min-h-[680px] flex-col justify-between overflow-hidden bg-[#172554] p-12 text-white lg:flex">
          <div class="absolute -right-28 -top-28 h-80 w-80 rounded-full border border-white/10"></div>
          <div class="absolute -bottom-32 -left-20 h-96 w-96 rounded-full border border-white/10"></div>
          <div class="absolute right-12 top-40 h-40 w-40 rounded-full bg-blue-500/20 blur-3xl"></div>

          <a routerLink="/" class="relative z-10 text-2xl font-extrabold tracking-tight">
            Smart<span class="text-blue-400">Finance</span>
          </a>

          <div class="relative z-10 max-w-md">
            <div class="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
              <svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                <path d="M3 10.5 12 3l9 7.5V21H3V10.5Z" stroke-linejoin="round"/>
                <path d="M9 21v-6h6v6M7 10h10" stroke-linecap="round"/>
              </svg>
            </div>
            <h2 class="text-4xl font-bold leading-tight tracking-tight">
              Take control of your money. Build your future.
            </h2>
            <p class="mt-5 text-base leading-7 text-blue-100/75">
              Understand your spending, manage your budgets, and make smarter financial decisions from one place.
            </p>

            <div class="mt-10 space-y-5">
              <div class="flex items-center gap-3 text-sm text-blue-100">
                <span class="flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6"/></svg>
                </span>
                Track income and expenses
              </div>
              <div class="flex items-center gap-3 text-sm text-blue-100">
                <span class="flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6"/></svg>
                </span>
                Set budgets and savings goals
              </div>
              <div class="flex items-center gap-3 text-sm text-blue-100">
                <span class="flex h-8 w-8 items-center justify-center rounded-full bg-white/10">
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6"/></svg>
                </span>
                Make informed financial decisions
              </div>
            </div>
          </div>

          <p class="relative z-10 text-xs text-blue-200/60">Your finances. Your goals. Your control.</p>
        </section>

        <section class="flex items-center justify-center px-5 py-12 sm:px-12 lg:px-14">
          <div class="w-full max-w-md">
            <a routerLink="/" class="mb-12 inline-block text-xl font-extrabold tracking-tight text-slate-900 lg:hidden">
              Smart<span class="text-blue-600">Finance</span>
            </a>

            <div class="mb-9">
              <div class="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/>
                  <path d="m10 17 5-5-5-5M15 12H3" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <h1 class="text-3xl font-bold tracking-tight text-slate-900">Welcome back</h1>
              <p class="mt-2 text-sm text-slate-500">Sign in to continue managing your finances.</p>
            </div>

            @if (error) {
              <div class="mb-6">
                <app-feedback type="error" [message]="error" />
              </div>
            }

            <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-6">
              <div class="floating-field">
                <input id="login-email" type="email" formControlName="email"
                  placeholder=" " autocomplete="email"
                  [class.field-invalid]="form.controls.email.touched && form.controls.email.invalid">
                <label for="login-email">Email address</label>
                <svg class="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                  <rect x="3" y="5" width="18" height="14" rx="2"/>
                  <path d="m3 7 9 6 9-6" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              @if (form.controls.email.touched && form.controls.email.invalid) {
                <p class="-mt-4 text-xs text-red-600">Enter a valid email address.</p>
              }

              <div class="floating-field">
                <input id="login-password" [type]="showPassword ? 'text' : 'password'"
                  formControlName="password" placeholder=" " autocomplete="current-password"
                  [class.field-invalid]="form.controls.password.touched && form.controls.password.invalid">
                <label for="login-password">Password</label>
                <svg class="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                  <rect x="4" y="10" width="16" height="11" rx="2"/>
                  <path d="M8 10V7a4 4 0 0 1 8 0v3"/>
                </svg>
                <button type="button" (click)="showPassword = !showPassword"
                  class="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  [attr.aria-label]="showPassword ? 'Hide password' : 'Show password'">
                  @if (showPassword) {
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                      <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8"/>
                      <path d="M9.9 5.2A10.9 10.9 0 0 1 12 5c5 0 9 5 9 7a9.8 9.8 0 0 1-2.1 3.1M6.2 6.2C3.9 7.7 3 10 3 12c0 2 4 7 9 7 1.3 0 2.5-.3 3.5-.9" stroke-linecap="round"/>
                    </svg>
                  } @else {
                    <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                      <path d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  }
                </button>
              </div>
              @if (form.controls.password.touched && form.controls.password.invalid) {
                <p class="-mt-4 text-xs text-red-600">Password is required.</p>
              }

              <button type="submit" [disabled]="form.invalid || loading"
                class="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                @if (loading) {
                  <span class="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"></span>
                  Signing in...
                } @else {
                  Sign in to your account
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14m-6-6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>
                }
              </button>
            </form>

            @if (loading) {
              <app-loader text="Authenticating your account..." />
            }

            <p class="mt-8 text-center text-sm text-slate-500">
              Don't have an account?
              <a routerLink="/register" class="font-semibold text-blue-600 hover:text-blue-700">Create account</a>
            </p>

            <p class="mt-10 text-center text-xs text-slate-400">
              Secure access to your personal finance workspace.
            </p>
          </div>
        </section>
      </div>
    </main>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = false;
  showPassword = false;
  error = '';

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  submit(): void {
    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = '';

    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        const user = this.auth.getStoredUser();
        this.router.navigateByUrl(user?.role === 'Admin' ? '/admin' : '/dashboard');
      },
      error: err => {
        this.error = err.error?.message || err.error?.title || 'Invalid email or password. Please try again.';
        this.loading = false;
      }
    });
  }
}

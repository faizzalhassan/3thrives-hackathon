import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { FeedbackComponent } from '../../../shared/components/feedback/feedback.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, FeedbackComponent, LoaderComponent],
  template: `
    <main class="min-h-screen bg-[#F8FAFC] p-4 sm:p-8 flex items-center justify-center">
      <div class="grid w-full max-w-6xl overflow-hidden rounded-[28px] bg-white shadow-xl shadow-slate-200/60 lg:grid-cols-2">

        <section class="relative hidden min-h-[720px] flex-col justify-between overflow-hidden bg-[#172554] p-12 text-white lg:flex">
          <div class="absolute -right-28 -top-28 h-80 w-80 rounded-full border border-white/10"></div>
          <div class="absolute -bottom-32 -left-20 h-96 w-96 rounded-full border border-white/10"></div>
          <div class="absolute right-12 top-40 h-40 w-40 rounded-full bg-blue-500/20 blur-3xl"></div>

          <a routerLink="/" class="relative z-10 text-2xl font-extrabold tracking-tight">
            Smart<span class="text-blue-400">Finance</span>
          </a>

          <div class="relative z-10 max-w-md">
            <div class="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
              <svg class="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                <path d="M12 3v18M3 12h18" stroke-linecap="round"/>
                <circle cx="12" cy="12" r="9"/>
              </svg>
            </div>
            <h2 class="text-4xl font-bold leading-tight tracking-tight">
              A smarter relationship with money starts here.
            </h2>
            <p class="mt-5 text-base leading-7 text-blue-100/75">
              Create your account and bring your spending, budgets, and savings goals together in one workspace.
            </p>

            <div class="mt-10 rounded-2xl border border-white/10 bg-white/5 p-5">
              <p class="text-sm font-semibold">Your financial journey</p>
              <div class="mt-5 space-y-4">
                <div class="flex items-center gap-3 text-sm text-blue-100">
                  <span class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-400/20 text-blue-200">01</span>
                  Understand your spending
                </div>
                <div class="flex items-center gap-3 text-sm text-blue-100">
                  <span class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-400/20 text-blue-200">02</span>
                  Plan your monthly budget
                </div>
                <div class="flex items-center gap-3 text-sm text-blue-100">
                  <span class="flex h-8 w-8 items-center justify-center rounded-full bg-blue-400/20 text-blue-200">03</span>
                  Reach your savings goals
                </div>
              </div>
            </div>
          </div>

          <p class="relative z-10 text-xs text-blue-200/60">A better financial future begins with a first step.</p>
        </section>

        <section class="flex items-center justify-center px-5 py-10 sm:px-12 lg:px-14">
          <div class="w-full max-w-md">
            <a routerLink="/" class="mb-8 inline-block text-xl font-extrabold tracking-tight text-slate-900 lg:hidden">
              Smart<span class="text-blue-600">Finance</span>
            </a>

            <div class="mb-7">
              <div class="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <circle cx="9" cy="8" r="4"/>
                  <path d="M3 21v-2a6 6 0 0 1 12 0v2M19 8v6m-3-3h6" stroke-linecap="round"/>
                </svg>
              </div>
              <h1 class="text-3xl font-bold tracking-tight text-slate-900">Create your account</h1>
              <p class="mt-2 text-sm text-slate-500">Start building better financial habits today.</p>
            </div>

            @if (error) {
              <div class="mb-5">
                <app-feedback type="error" [message]="error" />
              </div>
            }

            <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-5">
              <div class="floating-field">
                <input id="register-name" type="text" formControlName="fullName"
                  placeholder=" " autocomplete="name"
                  [class.field-invalid]="form.controls.fullName.touched && form.controls.fullName.invalid">
                <label for="register-name">Full name</label>
                <svg class="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                  <circle cx="12" cy="8" r="4"/>
                  <path d="M4 21a8 8 0 0 1 16 0" stroke-linecap="round"/>
                </svg>
              </div>
              @if (form.controls.fullName.touched && form.controls.fullName.invalid) {
                <p class="-mt-3 text-xs text-red-600">Name must contain at least 3 characters.</p>
              }

              <div class="floating-field">
                <input id="register-email" type="email" formControlName="email"
                  placeholder=" " autocomplete="email"
                  [class.field-invalid]="form.controls.email.touched && form.controls.email.invalid">
                <label for="register-email">Email address</label>
                <svg class="field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
                  <rect x="3" y="5" width="18" height="14" rx="2"/>
                  <path d="m3 7 9 6 9-6" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              @if (form.controls.email.touched && form.controls.email.invalid) {
                <p class="-mt-3 text-xs text-red-600">Enter a valid email address.</p>
              }

              <div class="floating-field">
                <input id="register-password" [type]="showPassword ? 'text' : 'password'"
                  formControlName="password" placeholder=" " autocomplete="new-password"
                  [class.field-invalid]="form.controls.password.touched && form.controls.password.invalid">
                <label for="register-password">Create password</label>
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

              <div class="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
                <p class="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Password requirements</p>
                <div class="grid grid-cols-1 gap-2">
                  <div class="flex items-center gap-2 text-xs" [class.text-green-600]="hasMinLength" [class.text-slate-500]="!hasMinLength">
                    <span class="flex h-4 w-4 items-center justify-center rounded-full" [class.bg-green-100]="hasMinLength" [class.bg-slate-200]="!hasMinLength">
                      @if (hasMinLength) {
                        <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m5 12 4 4L19 6"/></svg>
                      } @else {
                        <span class="h-1 w-1 rounded-full bg-slate-500"></span>
                      }
                    </span>
                    At least 8 characters
                  </div>

                  <div class="flex items-center gap-2 text-xs" [class.text-green-600]="startsWithUppercase" [class.text-slate-500]="!startsWithUppercase">
                    <span class="flex h-4 w-4 items-center justify-center rounded-full" [class.bg-green-100]="startsWithUppercase" [class.bg-slate-200]="!startsWithUppercase">
                      @if (startsWithUppercase) {
                        <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m5 12 4 4L19 6"/></svg>
                      } @else {
                        <span class="h-1 w-1 rounded-full bg-slate-500"></span>
                      }
                    </span>
                    Starts with an uppercase letter
                  </div>

                  <div class="flex items-center gap-2 text-xs" [class.text-green-600]="endsWithNumber" [class.text-slate-500]="!endsWithNumber">
                    <span class="flex h-4 w-4 items-center justify-center rounded-full" [class.bg-green-100]="endsWithNumber" [class.bg-slate-200]="!endsWithNumber">
                      @if (endsWithNumber) {
                        <svg class="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="m5 12 4 4L19 6"/></svg>
                      } @else {
                        <span class="h-1 w-1 rounded-full bg-slate-500"></span>
                      }
                    </span>
                    Ends with a number
                  </div>

                  <div class="flex items-center gap-2 text-xs text-slate-400">
                    <span class="flex h-4 w-4 items-center justify-center rounded-full bg-slate-200">
                      <span class="h-1 w-1 rounded-full bg-slate-500"></span>
                    </span>
                    Special character is optional
                  </div>
                </div>
              </div>

              @if (form.controls.password.touched && form.controls.password.invalid) {
                <p class="-mt-3 text-xs text-red-600">Please meet all required password conditions.</p>
              }

              <button type="submit" [disabled]="form.invalid || loading"
                class="flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                @if (loading) {
                  <span class="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white"></span>
                  Creating account...
                } @else {
                  Create your account
                  <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14m-6-6 6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>
                }
              </button>
            </form>

            @if (loading) {
              <app-loader text="Creating your secure account..." />
            }

            <p class="mt-7 text-center text-sm text-slate-500">
              Already have an account?
              <a routerLink="/login" class="font-semibold text-blue-600 hover:text-blue-700">Sign in</a>
            </p>

            <p class="mt-8 text-center text-xs text-slate-400">
              By creating an account, you can start organizing your finances in one place.
            </p>
          </div>
        </section>
      </div>
    </main>
  `
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  loading = false;
  showPassword = false;
  error = '';

  form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [
      Validators.required,
      Validators.minLength(8),
      Validators.pattern(/^[A-Z]/),
      Validators.pattern(/[0-9]$/)
    ]]
  });

  get passwordValue(): string {
    return this.form.controls.password.value;
  }

  get hasMinLength(): boolean {
    return this.passwordValue.length >= 8;
  }

  get startsWithUppercase(): boolean {
    return /^[A-Z]/.test(this.passwordValue);
  }

  get endsWithNumber(): boolean {
    return /[0-9]$/.test(this.passwordValue);
  }

  submit(): void {
    if (this.form.invalid || this.loading) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = '';

    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => this.router.navigateByUrl('/dashboard'),
      error: err => {
        this.error = err.error?.message || err.error?.title || 'Unable to create your account. Please try again.';
        this.loading = false;
      }
    });
  }
}

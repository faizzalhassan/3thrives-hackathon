import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="min-h-screen bg-[#FAFAFA] md:flex">
      @if (mobileMenuOpen) {
        <button class="fixed inset-0 z-30 bg-black/40 md:hidden"
          aria-label="Close navigation" (click)="mobileMenuOpen = false"></button>
      }

      <aside class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-neutral-200 bg-white transition-transform md:sticky md:top-0 md:h-screen md:translate-x-0"
        [class.-translate-x-full]="!mobileMenuOpen">

        <div class="flex h-20 shrink-0 items-center justify-between border-b border-neutral-100 px-5">
          <a routerLink="/dashboard"
            class="whitespace-nowrap font-heading text-xl font-extrabold tracking-tight text-neutral-950">
            Smart<span class="text-blue-600">Finance</span>
          </a>
          <button class="ml-2 shrink-0 text-neutral-500 md:hidden"
            (click)="mobileMenuOpen = false" aria-label="Close menu">✕</button>
        </div>

        <div class="px-5 pt-7">
          <p class="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Workspace
          </p>

          <nav class="space-y-1">
            @for (item of navigation; track item.path) {
              <a [routerLink]="item.path"
                routerLinkActive="bg-neutral-100 text-neutral-950 font-semibold"
                [routerLinkActiveOptions]="{ exact: true }"
                (click)="mobileMenuOpen = false"
                class="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-neutral-600 transition hover:bg-neutral-50">
                <span class="w-6 shrink-0 text-center text-base">{{ item.icon }}</span>
                {{ item.label }}
              </a>
            }
          </nav>

          @if (isAdmin) {
            <p class="mb-3 mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-neutral-400">
              Administration
            </p>
            <a routerLink="/admin" routerLinkActive="bg-neutral-100 text-neutral-950 font-semibold"
              (click)="mobileMenuOpen = false"
              class="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-neutral-600 hover:bg-neutral-50">
              <span class="w-6 shrink-0 text-center">⚙</span>
              Admin Dashboard
            </a>
          }
        </div>

        <div class="mt-auto shrink-0 border-t border-neutral-100 p-5">
          <div class="mb-4 flex items-center gap-3">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-neutral-100 font-bold">
              {{ initials }}
            </div>
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold">{{ fullName }}</p>
              <p class="text-xs text-neutral-500">{{ isAdmin ? 'Administrator' : 'Personal account' }}</p>
            </div>
          </div>
          <button (click)="logout()"
            class="w-full rounded-xl border border-neutral-200 px-4 py-2.5 text-left text-sm font-medium text-neutral-600 hover:bg-neutral-50">
            Sign out
          </button>
        </div>
      </aside>

      <div class="min-w-0 flex-1">
        <header class="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-neutral-200 bg-white/95 px-5 backdrop-blur md:hidden">
          <button (click)="mobileMenuOpen = true"
            class="rounded-lg border border-neutral-200 px-3 py-2" aria-label="Open menu">
            ☰
          </button>
          <span class="whitespace-nowrap font-heading text-lg font-bold">
            Smart<span class="text-blue-600">Finance</span>
          </span>
          <span class="w-10"></span>
        </header>
        <router-outlet />
      </div>
    </div>
  `
})
export class MainLayoutComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  mobileMenuOpen = false;

  navigation = [
    { label: 'Dashboard', path: '/dashboard', icon: '▦' },
    { label: 'Transactions', path: '/transactions', icon: '↕' },
    { label: 'Budgets', path: '/budgets', icon: '◷' },
    { label: 'Savings Goals', path: '/savings-goals', icon: '◎' },
    { label: 'Reports & Analytics', path: '/reports', icon: '▤' }
  ];

  get fullName(): string {
    return this.auth.getStoredUser()?.fullName ?? 'User';
  }

  get initials(): string {
    return this.fullName.split(' ')
      .filter(Boolean)
      .map(part => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  get isAdmin(): boolean {
    return this.auth.isAdmin();
  }

  logout(): void {
    this.auth.logout();
  }
}
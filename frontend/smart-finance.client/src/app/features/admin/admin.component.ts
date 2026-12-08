import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  totalTransactions: number;
  totalTransactionVolume: number;
}

interface AdminUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAtUtc: string;
  transactionCount: number;
}

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  template: `
    <main class="p-5 md:p-8">
      <div class="mx-auto max-w-7xl">
        <div class="mb-8">
          <p class="text-sm text-neutral-500">Platform overview and account controls</p>
          <h1 class="mt-1 text-3xl font-bold">Admin Dashboard</h1>
        </div>

        @if (error) {
          <div class="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {{ error }}
          </div>
        }

        @if (loadingStats) {
          <div class="rounded-2xl border bg-white p-8 text-center text-neutral-500">
            Loading dashboard...
          </div>
        } @else if (stats) {
          <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            <article class="rounded-2xl border bg-white p-5">
              <p class="text-sm text-neutral-500">Total users</p>
              <p class="mt-3 text-2xl font-bold">{{ stats.totalUsers }}</p>
            </article>
            <article class="rounded-2xl border bg-white p-5">
              <p class="text-sm text-neutral-500">Active users</p>
              <p class="mt-3 text-2xl font-bold text-emerald-600">{{ stats.activeUsers }}</p>
            </article>
            <article class="rounded-2xl border bg-white p-5">
              <p class="text-sm text-neutral-500">Inactive users</p>
              <p class="mt-3 text-2xl font-bold text-red-600">{{ stats.inactiveUsers }}</p>
            </article>
            <article class="rounded-2xl border bg-white p-5">
              <p class="text-sm text-neutral-500">Transactions</p>
              <p class="mt-3 text-2xl font-bold">{{ stats.totalTransactions }}</p>
            </article>
            <article class="rounded-2xl border bg-white p-5">
              <p class="text-sm text-neutral-500">Transaction volume</p>
              <p class="mt-3 text-xl font-bold">
                {{ stats.totalTransactionVolume | currency:'PKR':'symbol':'1.0-0' }}
              </p>
            </article>
          </section>
        }

        <section class="mt-8 overflow-hidden rounded-2xl border bg-white">
          <div class="flex flex-col gap-4 border-b p-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 class="text-lg font-bold">User Management</h2>
              <p class="mt-1 text-sm text-neutral-500">View and manage registered accounts</p>
            </div>
            <div class="flex flex-wrap gap-2">
              <input
                type="search"
                [(ngModel)]="search"
                (keyup.enter)="loadUsers()"
                placeholder="Search name or email"
                class="min-w-0 rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              >
              <select [(ngModel)]="statusFilter"
                class="rounded-xl border border-neutral-200 px-3 py-2 text-sm">
                <option value="">All users</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
              <button (click)="loadUsers()"
                class="rounded-xl bg-neutral-900 px-4 py-2 text-sm font-semibold text-white">
                Search
              </button>
            </div>
          </div>

          @if (loadingUsers) {
            <div class="p-10 text-center text-sm text-neutral-500">Loading users...</div>
          } @else if (!users.length) {
            <div class="p-10 text-center text-sm text-neutral-500">No users found.</div>
          } @else {
            <div class="overflow-x-auto">
              <table class="w-full min-w-[850px] text-left text-sm">
                <thead class="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                  <tr>
                    <th class="px-5 py-4 font-semibold">User</th>
                    <th class="px-5 py-4 font-semibold">Role</th>
                    <th class="px-5 py-4 font-semibold">Transactions</th>
                    <th class="px-5 py-4 font-semibold">Joined</th>
                    <th class="px-5 py-4 font-semibold">Status</th>
                    <th class="px-5 py-4 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-neutral-100">
                  @for (user of users; track user.id) {
                    <tr class="hover:bg-neutral-50">
                      <td class="px-5 py-4">
                        <p class="font-semibold">{{ user.fullName }}</p>
                        <p class="mt-1 text-xs text-neutral-500">{{ user.email }}</p>
                      </td>
                      <td class="px-5 py-4">{{ user.role }}</td>
                      <td class="px-5 py-4">{{ user.transactionCount }}</td>
                      <td class="px-5 py-4 text-neutral-500">
                        {{ user.createdAtUtc | date:'mediumDate' }}
                      </td>
                      <td class="px-5 py-4">
                        <span class="rounded-full px-3 py-1 text-xs font-semibold"
                          [class.bg-emerald-50]="user.isActive"
                          [class.text-emerald-700]="user.isActive"
                          [class.bg-red-50]="!user.isActive"
                          [class.text-red-700]="!user.isActive">
                          {{ user.isActive ? 'Active' : 'Inactive' }}
                        </span>
                      </td>
                      <td class="px-5 py-4 text-right">
                        @if (user.role.toLowerCase() !== 'admin') {
                          <button
                            (click)="toggleUserStatus(user)"
                            [disabled]="updatingUserId === user.id"
                            class="rounded-lg border px-3 py-2 text-xs font-semibold disabled:opacity-50"
                            [class.border-red-200]="user.isActive"
                            [class.text-red-600]="user.isActive"
                            [class.border-emerald-200]="!user.isActive"
                            [class.text-emerald-700]="!user.isActive">
                            {{ updatingUserId === user.id ? 'Updating...' : user.isActive ? 'Deactivate' : 'Activate' }}
                          </button>
                        } @else {
                          <span class="text-xs text-neutral-400">Protected</span>
                        }
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>
      </div>
    </main>
  `
})
export class AdminComponent implements OnInit {
  private http = inject(HttpClient);
  private api = environment.apiUrl;

  stats: AdminStats | null = null;
  users: AdminUser[] = [];

  loadingStats = true;
  loadingUsers = true;
  updatingUserId: string | null = null;
  search = '';
  statusFilter = '';
  error = '';

  ngOnInit(): void {
    this.loadDashboard();
    this.loadUsers();
  }

  loadDashboard(): void {
    this.loadingStats = true;

    this.http.get<AdminStats>(`${this.api}/admin/dashboard`).subscribe({
      next: result => {
        this.stats = result;
        this.loadingStats = false;
      },
      error: err => {
        this.error = err.error?.message || 'Unable to load admin dashboard.';
        this.loadingStats = false;
      }
    });
  }

  loadUsers(): void {
    this.loadingUsers = true;
    this.error = '';

    let params = new HttpParams()
      .set('search', this.search.trim());

    if (this.statusFilter !== '') {
      params = params.set('isActive', this.statusFilter);
    }

    this.http.get<AdminUser[]>(`${this.api}/admin/users`, { params }).subscribe({
      next: result => {
        this.users = result;
        this.loadingUsers = false;
      },
      error: err => {
        this.error = err.error?.message || 'Unable to load users.';
        this.loadingUsers = false;
      }
    });
  }

  toggleUserStatus(user: AdminUser): void {
    const newStatus = !user.isActive;

    this.updatingUserId = user.id;
    this.error = '';

    const params = new HttpParams().set('isActive', String(newStatus));

    this.http.patch(
      `${this.api}/admin/users/${user.id}/status`,
      null,
      { params }
    ).subscribe({
      next: () => {
        user.isActive = newStatus;
        this.updatingUserId = null;
        this.loadDashboard();
      },
      error: err => {
        this.error = err.error?.message || 'Unable to update user status.';
        this.updatingUserId = null;
      }
    });
  }
}

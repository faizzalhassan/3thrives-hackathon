import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { finalize, timeout } from 'rxjs';

interface Category {
  id: string;
  name: string;
  type: string;
}

interface Budget {
  id: string;
  categoryId: string;
  categoryName: string;
  description: string;
  amount: number;
  spent: number;
  remaining: number;
  month: number;
  year: number;
}

@Component({
  selector: 'app-budgets',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe],
  template: `
    <main class="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
      <div class="mx-auto max-w-7xl">

        <header class="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wider text-blue-600">FINANCIAL PLANNING</p>
            <h1 class="mt-2 font-heading text-2xl font-bold text-slate-900 md:text-3xl">Budgets</h1>
            <p class="mt-1 text-sm text-slate-500">Set spending limits and stay in control of your money.</p>
          </div>
          <button (click)="openCreate()"
            class="inline-flex items-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800">
            <span class="text-lg">+</span> Create budget
          </button>
        </header>

        @if (success) {
          <div class="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            {{ success }}
          </div>
        }

        @if (pageError) {
          <div class="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {{ pageError }}
          </div>
        }

        <!-- Stats pills -->
        <section class="mb-6 flex flex-wrap gap-3">
          <div class="inline-flex items-center gap-2.5 rounded-full border border-neutral-200 bg-white px-4 py-2 shadow-sm">
            <span class="h-2 w-2 rounded-full bg-neutral-400"></span>
            <span class="text-sm text-neutral-500">Total budget</span>
            <span class="text-sm font-bold text-neutral-900">{{ totalBudget | currency:'PKR':'symbol':'1.0-0' }}</span>
          </div>

          <div class="inline-flex items-center gap-2.5 rounded-full border border-orange-200 bg-orange-50 px-4 py-2 shadow-sm">
            <span class="h-2 w-2 rounded-full bg-orange-500"></span>
            <span class="text-sm text-orange-700">Spent</span>
            <span class="text-sm font-bold text-orange-700">{{ totalSpent | currency:'PKR':'symbol':'1.0-0' }}</span>
          </div>

          <div class="inline-flex items-center gap-2.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 shadow-sm">
            <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
            <span class="text-sm text-emerald-700">Remaining</span>
            <span class="text-sm font-bold text-emerald-700">{{ totalRemaining | currency:'PKR':'symbol':'1.0-0' }}</span>
          </div>
        </section>

        @if (loading) {
          <div class="grid gap-5 md:grid-cols-2">
            @for (item of [1,2,3,4]; track item) {
              <div class="animate-pulse rounded-2xl border border-neutral-200 bg-white p-6">
                <div class="h-4 w-1/3 rounded bg-neutral-100"></div>
                <div class="mt-5 h-3 rounded bg-neutral-100"></div>
                <div class="mt-5 h-3 w-2/3 rounded bg-neutral-100"></div>
              </div>
            }
          </div>
        } @else if (budgets.length === 0) {
          <div class="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
            <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-600">
              ▤
            </div>
            <h2 class="mt-4 text-lg font-bold text-neutral-900">No budgets yet</h2>
            <p class="mt-2 text-sm text-neutral-500">
              Create your first monthly budget to start tracking spending.
            </p>
            <button (click)="openCreate()"
              class="mt-5 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">
              Create your first budget
            </button>
          </div>
        } @else {
          <div class="grid gap-5 md:grid-cols-2">
            @for (budget of budgets; track budget.id) {
              <article class="rounded-2xl border border-neutral-200 bg-white p-6 transition hover:shadow-sm">

                <div class="mb-5 flex items-start justify-between gap-3">
                  <div class="flex items-center gap-3">
                    <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-lg font-bold text-blue-600">
                      ▤
                    </div>
                    <div>
                      <h2 class="font-bold text-neutral-900">
                        {{ budget.categoryName || categoryName(budget.categoryId) }}
                      </h2>
                      <p class="mt-1 text-xs text-neutral-500">
                        {{ monthName(budget.month) }} {{ budget.year }}
                      </p>
                    </div>
                  </div>

                  <div class="flex gap-1">
                    <button (click)="openEdit(budget)" title="Edit budget"
                      class="rounded-lg p-2 text-neutral-500 transition hover:bg-blue-50 hover:text-blue-600">
                      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="1.8">
                        <path d="M12 20h9"/>
                        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/>
                      </svg>
                    </button>

                    <button (click)="deleteBudget(budget.id)" title="Delete budget"
                      class="rounded-lg p-2 text-neutral-500 transition hover:bg-red-50 hover:text-red-600">
                      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" stroke-width="1.8">
                        <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/>
                      </svg>
                    </button>
                  </div>
                </div>

                @if (budget.description) {
                  <p class="mb-4 text-sm text-neutral-500">
                    {{ budget.description }}
                  </p>
                }

                <div class="mb-2 flex items-center justify-between text-sm">
                  <span class="text-neutral-500">Spent</span>
                  <span class="font-semibold text-neutral-800">
                    {{ budget.spent | currency:'PKR':'symbol':'1.0-0' }}
                  </span>
                </div>

                <div class="h-2.5 overflow-hidden rounded-full bg-neutral-100">
                  <div class="h-full rounded-full transition-all"
                    [style.width.%]="progress(budget)"
                    [class.bg-red-500]="progress(budget) >= 100"
                    [class.bg-orange-400]="progress(budget) >= 80 && progress(budget) < 100"
                    [class.bg-emerald-500]="progress(budget) < 80">
                  </div>
                </div>

                <div class="mt-4 flex justify-between gap-3 text-sm">
                  <span class="text-neutral-500">
                    Limit: {{ budget.amount | currency:'PKR':'symbol':'1.0-0' }}
                  </span>
                  <span class="font-semibold"
                    [class.text-red-600]="remaining(budget) < 0"
                    [class.text-emerald-600]="remaining(budget) >= 0">
                    {{ remaining(budget) | currency:'PKR':'symbol':'1.0-0' }} left
                  </span>
                </div>

                <div class="mt-3 flex items-center justify-between text-xs text-neutral-400">
                  <span>{{ progress(budget) | number:'1.0-0' }}% used</span>

                  @if (progress(budget) >= 100) {
                    <span class="font-semibold text-red-600">Limit exceeded</span>
                  } @else if (progress(budget) >= 80) {
                    <span class="font-semibold text-orange-600">Approaching limit</span>
                  } @else {
                    <span class="font-semibold text-emerald-600">On track</span>
                  }
                </div>
              </article>
            }
          </div>
        }
      </div>
    </main>

    @if (drawerOpen) {
      <div class="fixed inset-0 z-40 bg-neutral-950/40 backdrop-blur-[2px]"
        (click)="closeDrawer()"></div>

      <aside class="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl animate-fade-in">

        <header class="flex shrink-0 items-center justify-between border-b border-neutral-100 px-5 py-5">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-blue-600">
              {{ editing ? 'UPDATE RECORD' : 'MONTHLY PLANNING' }}
            </p>
            <h2 class="mt-1 text-xl font-bold text-neutral-900">
              {{ editing ? 'Edit budget' : 'Create a budget' }}
            </h2>
            <p class="mt-1 text-sm text-neutral-500">
              Choose an expense category and set your spending limit.
            </p>
          </div>

          <button (click)="closeDrawer()" aria-label="Close drawer"
            class="rounded-xl p-2.5 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900">
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2">
              <path d="m18 6-12 12M6 6l12 12"/>
            </svg>
          </button>
        </header>

        <div class="custom-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-6">

          @if (drawerError) {
            <div class="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {{ drawerError }}
            </div>
          }

          <form id="budgetForm" (ngSubmit)="saveBudget()" class="space-y-6">

            <div>
              <label class="mb-2 block text-xs font-semibold text-neutral-700">
                Expense category
              </label>

              <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                @for (category of categories; track category.id) {
                  <button type="button" (click)="form.categoryId = category.id"
                    class="rounded-xl border px-3 py-3 text-left text-sm transition"
                    [class.border-blue-500]="form.categoryId === category.id"
                    [class.bg-blue-50]="form.categoryId === category.id"
                    [class.text-blue-700]="form.categoryId === category.id"
                    [class.border-neutral-200]="form.categoryId !== category.id"
                    [class.text-neutral-600]="form.categoryId !== category.id">
                    <span class="block font-semibold">{{ category.name }}</span>
                    <span class="mt-1 block text-xs opacity-60">Expense category</span>
                  </button>
                }
              </div>

              @if (categories.length === 0) {
                <p class="text-sm text-neutral-500">No expense categories available.</p>
              }

              @if (submitted && !form.categoryId) {
                <p class="mt-2 text-xs text-red-600">Please select a category.</p>
              }
            </div>

            <div>
              <label class="mb-2 block text-xs font-semibold text-neutral-700">
                Description
              </label>
              <input name="description" [(ngModel)]="form.description"
                class="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="e.g. Monthly grocery budget" required>

              @if (submitted && !form.description.trim()) {
                <p class="mt-1 text-xs text-red-600">Please enter a description.</p>
              }
            </div>

            <div>
              <label class="mb-2 block text-xs font-semibold text-neutral-700">
                Monthly spending limit
              </label>

              <div class="flex items-center rounded-xl border border-neutral-200 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <span class="text-sm font-semibold text-neutral-400">PKR</span>
                <input name="amount" type="number" min="1" step="0.01"
                  [(ngModel)]="form.amount"
                  class="w-full border-0 bg-transparent px-3 py-3 text-sm outline-none"
                  placeholder="25000" required>
              </div>

              @if (submitted && form.amount <= 0) {
                <p class="mt-1 text-xs text-red-600">
                  Enter a budget amount greater than zero.
                </p>
              }
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="mb-2 block text-xs font-semibold text-neutral-700">Month</label>
                <select name="month" [(ngModel)]="form.month"
                  class="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500">
                  @for (month of months; track month.value) {
                    <option [ngValue]="month.value">{{ month.label }}</option>
                  }
                </select>
              </div>

              <div>
                <label class="mb-2 block text-xs font-semibold text-neutral-700">Year</label>
                <input name="year" type="number" min="2000" max="2100"
                  [(ngModel)]="form.year" required
                  class="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none focus:border-blue-500">
              </div>
            </div>

            <div class="rounded-xl border border-blue-100 bg-blue-50 p-4">
              <p class="text-sm font-semibold text-blue-900">Budget tip</p>
              <p class="mt-1 text-xs leading-5 text-blue-700">
                Choose a realistic limit for this category. You can monitor your spending progress from the budgets overview.
              </p>
            </div>

          </form>
        </div>

        <footer class="flex shrink-0 gap-3 border-t border-neutral-100 bg-white px-5 py-4">
          <button type="button" (click)="closeDrawer()"
            class="flex-1 rounded-xl border border-neutral-200 px-4 py-3 text-sm font-semibold text-neutral-600 hover:bg-neutral-50">
            Cancel
          </button>

          <button type="submit" form="budgetForm" [disabled]="saving"
            class="flex-1 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50">
            {{ saving ? 'Saving...' : editing ? 'Update budget' : 'Save budget' }}
          </button>
        </footer>
      </aside>
    }
  `
})
export class BudgetsComponent implements OnInit {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private api = environment.apiUrl;

  budgets: Budget[] = [];
  categories: Category[] = [];

  loading = true;
  saving = false;
  drawerOpen = false;
  editing = false;
  editingId = '';
  submitted = false;

  drawerError = '';
  pageError = '';
  success = '';

  months = [
    { value: 1, label: 'January' },
    { value: 2, label: 'February' },
    { value: 3, label: 'March' },
    { value: 4, label: 'April' },
    { value: 5, label: 'May' },
    { value: 6, label: 'June' },
    { value: 7, label: 'July' },
    { value: 8, label: 'August' },
    { value: 9, label: 'September' },
    { value: 10, label: 'October' },
    { value: 11, label: 'November' },
    { value: 12, label: 'December' }
  ];

  form = this.emptyForm();

  private emptyForm() {
    return {
      categoryId: '',
      description: '',
      amount: 0,
      month: new Date().getMonth() + 1,
      year: new Date().getFullYear()
    };
  }

  get totalBudget(): number {
    return this.budgets.reduce((sum, b) => sum + Number(b.amount), 0);
  }

  get totalSpent(): number {
    return this.budgets.reduce((sum, b) => sum + Number(b.spent), 0);
  }

  get totalRemaining(): number {
    return this.budgets.reduce((sum, b) => sum + this.remaining(b), 0);
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.pageError = '';

    this.http.get<Budget[]>(`${this.api}/budgets`)
      .pipe(
        timeout(15000),
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: data => {
          this.budgets = data;
          this.cdr.detectChanges();
        },
        error: err => {
          this.pageError = err.name === 'TimeoutError'
            ? 'Loading budgets timed out. Please try again.'
            : err.error?.message || 'Unable to load budgets.';
          this.cdr.detectChanges();
        }
      });

    this.http.get<Category[]>(`${this.api}/categories`)
      .pipe(timeout(15000))
      .subscribe({
        next: data => {
          this.categories = data.filter(c => c.type === 'Expense');
          this.cdr.detectChanges();
        },
        error: () => {
          this.pageError = 'Unable to load categories.';
          this.cdr.detectChanges();
        }
      });
  }

  openCreate(): void {
    this.editing = false;
    this.editingId = '';
    this.form = this.emptyForm();
    this.drawerError = '';
    this.submitted = false;
    this.drawerOpen = true;
  }

  openEdit(budget: Budget): void {
    this.editing = true;
    this.editingId = budget.id;

    this.form = {
      categoryId: budget.categoryId,
      description: budget.description || '',
      amount: Number(budget.amount),
      month: Number(budget.month),
      year: Number(budget.year)
    };

    this.drawerError = '';
    this.submitted = false;
    this.drawerOpen = true;
  }

  closeDrawer(): void {
    if (this.saving) return;
    this.drawerOpen = false;
  }

  saveBudget(): void {
    this.submitted = true;
    this.drawerError = '';

    if (
      !this.form.categoryId ||
      !this.form.description.trim() ||
      this.form.amount <= 0 ||
      this.form.year < 2000 ||
      this.form.year > 2100
    ) {
      this.drawerError = 'Please complete all required fields correctly.';
      return;
    }

    this.saving = true;

    const payload = {
      categoryId: this.form.categoryId,
      description: this.form.description.trim(),
      amount: Number(this.form.amount),
      month: Number(this.form.month),
      year: Number(this.form.year)
    };

    const wasEditing = this.editing;
    const request = wasEditing
      ? this.http.put(`${this.api}/budgets/${this.editingId}`, payload)
      : this.http.post(`${this.api}/budgets`, payload);

    request
      .pipe(
        timeout(15000),
        finalize(() => {
          this.saving = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: () => {
          this.drawerOpen = false;
          this.success = wasEditing
            ? 'Budget updated successfully.'
            : 'Budget created successfully.';
          this.loadData();
        },
        error: err => {
          this.drawerError = err.name === 'TimeoutError'
            ? 'The request timed out. Please check your budgets before trying again.'
            : err.error?.message || err.error?.title || 'Unable to save budget.';
          this.cdr.detectChanges();
        }
      });
  }

  deleteBudget(id: string): void {
    if (!confirm('Delete this budget?')) return;

    this.http.delete(`${this.api}/budgets/${id}`)
      .pipe(timeout(15000))
      .subscribe({
        next: () => {
          this.success = 'Budget deleted successfully.';
          this.loadData();
        },
        error: () => {
          this.pageError = 'Unable to delete budget.';
          this.cdr.detectChanges();
        }
      });
  }

  progress(budget: Budget): number {
    return budget.amount > 0
      ? Math.min((Number(budget.spent) / Number(budget.amount)) * 100, 100)
      : 0;
  }

  remaining(budget: Budget): number {
    return Number(budget.remaining ?? (budget.amount - budget.spent));
  }

  categoryName(id: string): string {
    return this.categories.find(c => c.id === id)?.name || 'Budget';
  }

  monthName(month: number): string {
    return this.months.find(m => m.value === month)?.label || '';
  }
}
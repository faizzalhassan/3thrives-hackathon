import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { finalize, timeout } from 'rxjs';

interface Transaction {
  id: string;
  categoryId: string;
  categoryName: string;
  type: string;
  amount: number;
  description: string;
  transactionDate: string;
}

interface Category {
  id: string;
  name: string;
  type: string;
}

type SortKey = 'description' | 'categoryName' | 'transactionDate' | 'type' | 'amount';
type SortDir = 'asc' | 'desc';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  template: `
    <main class="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
      <div class="mx-auto max-w-7xl">

        <header class="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wider text-blue-600">FINANCIAL ACTIVITY</p>
            <h1 class="mt-2 font-heading text-2xl font-bold text-slate-900 md:text-3xl">Transactions</h1>
            <p class="mt-1 text-sm text-slate-500">Keep track of every rupee coming in and going out.</p>
          </div>
          <button (click)="openCreate()"
            class="inline-flex items-center gap-2 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800">
            <span class="text-lg">+</span> Add transaction
          </button>
        </header>

        @if (success) {
          <div class="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <span class="font-bold">✓</span> {{ success }}
          </div>
        }
        @if (pageError) {
          <div class="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{{ pageError }}</div>
        }

        <!-- Stats pills -->
        <section class="mb-6 flex flex-wrap gap-3">
          <div class="inline-flex items-center gap-2.5 rounded-full border border-neutral-200 bg-white px-4 py-2 shadow-sm">
            <span class="h-2 w-2 rounded-full bg-neutral-400"></span>
            <span class="text-sm text-neutral-500">Transactions</span>
            <span class="text-sm font-bold text-neutral-900">{{ transactions.length }}</span>
          </div>

          <div class="inline-flex items-center gap-2.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 shadow-sm">
            <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
            <span class="text-sm text-emerald-700">Income</span>
            <span class="text-sm font-bold text-emerald-700">{{ totalIncome | currency:'PKR':'symbol':'1.0-0' }}</span>
          </div>

          <div class="inline-flex items-center gap-2.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 shadow-sm">
            <span class="h-2 w-2 rounded-full bg-red-500"></span>
            <span class="text-sm text-red-700">Expenses</span>
            <span class="text-sm font-bold text-red-700">{{ totalExpenses | currency:'PKR':'symbol':'1.0-0' }}</span>
          </div>
        </section>

        <section class="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <div class="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 p-5">
            <div>
              <h2 class="font-bold text-neutral-900">All transactions</h2>
              <p class="mt-1 text-xs text-neutral-500">Review and manage your financial activity</p>
            </div>
            <select [(ngModel)]="filterType" (ngModelChange)="applyView()"
              class="rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500">
              <option value="All">All types</option>
              <option value="Income">Income</option>
              <option value="Expense">Expenses</option>
            </select>
          </div>

          @if (loading) {
            <div class="space-y-4 p-6">
              @for (item of [1,2,3,4]; track item) {
                <div class="flex animate-pulse items-center gap-4">
                  <div class="h-10 w-10 rounded-xl bg-neutral-100"></div>
                  <div class="flex-1 space-y-2">
                    <div class="h-3 w-1/3 rounded bg-neutral-100"></div>
                    <div class="h-3 w-1/4 rounded bg-neutral-100"></div>
                  </div>
                  <div class="h-4 w-20 rounded bg-neutral-100"></div>
                </div>
              }
            </div>
          } @else if (filteredTransactions.length === 0) {
            <div class="p-14 text-center">
              <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-2xl text-neutral-400">↗</div>
              <h3 class="mt-4 font-bold text-neutral-800">No transactions found</h3>
              <p class="mt-1 text-sm text-neutral-500">Add a transaction to start tracking your activity.</p>
            </div>
          } @else {
            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm">
                <thead class="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                  <tr>
                    <th class="px-5 py-4 font-semibold" [attr.aria-sort]="ariaSort('description')">
                      <button type="button" (click)="sortBy('description')"
                        class="inline-flex items-center gap-1.5 uppercase tracking-wide transition hover:text-neutral-900"
                        [class.text-neutral-900]="sortKey === 'description'">
                        Description <span class="text-[11px]" [class.opacity-40]="sortKey !== 'description'">{{ sortIcon('description') }}</span>
                      </button>
                    </th>
                    <th class="px-5 py-4 font-semibold" [attr.aria-sort]="ariaSort('categoryName')">
                      <button type="button" (click)="sortBy('categoryName')"
                        class="inline-flex items-center gap-1.5 uppercase tracking-wide transition hover:text-neutral-900"
                        [class.text-neutral-900]="sortKey === 'categoryName'">
                        Category <span class="text-[11px]" [class.opacity-40]="sortKey !== 'categoryName'">{{ sortIcon('categoryName') }}</span>
                      </button>
                    </th>
                    <th class="px-5 py-4 font-semibold" [attr.aria-sort]="ariaSort('transactionDate')">
                      <button type="button" (click)="sortBy('transactionDate')"
                        class="inline-flex items-center gap-1.5 uppercase tracking-wide transition hover:text-neutral-900"
                        [class.text-neutral-900]="sortKey === 'transactionDate'">
                        Date <span class="text-[11px]" [class.opacity-40]="sortKey !== 'transactionDate'">{{ sortIcon('transactionDate') }}</span>
                      </button>
                    </th>
                    <th class="px-5 py-4 font-semibold" [attr.aria-sort]="ariaSort('type')">
                      <button type="button" (click)="sortBy('type')"
                        class="inline-flex items-center gap-1.5 uppercase tracking-wide transition hover:text-neutral-900"
                        [class.text-neutral-900]="sortKey === 'type'">
                        Type <span class="text-[11px]" [class.opacity-40]="sortKey !== 'type'">{{ sortIcon('type') }}</span>
                      </button>
                    </th>
                    <th class="px-5 py-4 text-right font-semibold" [attr.aria-sort]="ariaSort('amount')">
                      <button type="button" (click)="sortBy('amount')"
                        class="inline-flex items-center gap-1.5 uppercase tracking-wide transition hover:text-neutral-900"
                        [class.text-neutral-900]="sortKey === 'amount'">
                        Amount <span class="text-[11px]" [class.opacity-40]="sortKey !== 'amount'">{{ sortIcon('amount') }}</span>
                      </button>
                    </th>
                    <th class="px-5 py-4 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-neutral-100">
                  @for (transaction of filteredTransactions; track transaction.id) {
                    <tr class="transition hover:bg-neutral-50">
                      <td class="px-5 py-4 font-semibold text-neutral-800">{{ transaction.description || 'Transaction' }}</td>
                      <td class="px-5 py-4 text-neutral-500">{{ transaction.categoryName || 'Uncategorized' }}</td>
                      <td class="px-5 py-4 text-neutral-500">{{ transaction.transactionDate | date:'mediumDate' }}</td>
                      <td class="px-5 py-4">
                        <span class="rounded-full px-3 py-1 text-xs font-semibold"
                          [class.bg-emerald-50]="transaction.type === 'Income'"
                          [class.text-emerald-700]="transaction.type === 'Income'"
                          [class.bg-red-50]="transaction.type === 'Expense'"
                          [class.text-red-700]="transaction.type === 'Expense'">
                          {{ transaction.type }}
                        </span>
                      </td>
                      <td class="px-5 py-4 text-right font-bold"
                        [class.text-emerald-600]="transaction.type === 'Income'"
                        [class.text-red-600]="transaction.type === 'Expense'">
                        {{ transaction.type === 'Income' ? '+' : '-' }}{{ transaction.amount | currency:'PKR':'symbol':'1.0-0' }}
                      </td>
                      <td class="px-5 py-4">
                        <div class="flex justify-end gap-2">
                          <button (click)="openEdit(transaction)" title="Edit transaction"
                            class="rounded-lg p-2 text-neutral-500 transition hover:bg-blue-50 hover:text-blue-600">
                            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>
                          </button>
                          <button (click)="deleteTransaction(transaction.id)" title="Delete transaction"
                            class="rounded-lg p-2 text-neutral-500 transition hover:bg-red-50 hover:text-red-600">
                            <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/></svg>
                          </button>
                        </div>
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

    @if (drawerOpen) {
      <div class="fixed inset-0 z-40 bg-neutral-950/40 backdrop-blur-[2px]" (click)="closeDrawer()"></div>

      <aside class="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl animate-fade-in">
        <header class="flex shrink-0 items-center justify-between border-b border-neutral-100 px-5 py-5">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-blue-600">{{ editing ? 'UPDATE RECORD' : 'NEW RECORD' }}</p>
            <h2 class="mt-1 text-xl font-bold text-neutral-900">{{ editing ? 'Edit transaction' : 'Add transaction' }}</h2>
            <p class="mt-1 text-sm text-neutral-500">Enter the details of your financial activity.</p>
          </div>
          <button (click)="closeDrawer()" aria-label="Close drawer"
            class="rounded-xl p-2.5 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-900">
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m18 6-12 12M6 6l12 12"/></svg>
          </button>
        </header>

        <div class="custom-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-6">
          @if (drawerError) {
            <div class="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ drawerError }}</div>
          }

          <form id="transactionForm" (ngSubmit)="saveTransaction()" class="space-y-6">
            <div>
              <label class="mb-2 block text-xs font-semibold text-neutral-700">Transaction type</label>
              <div class="grid grid-cols-2 gap-3">
                <button type="button" (click)="setType('Expense')"
                  class="flex items-center justify-center gap-2 rounded-xl border p-3.5 text-sm font-semibold transition"
                  [class.border-red-300]="form.type === 'Expense'"
                  [class.bg-red-50]="form.type === 'Expense'"
                  [class.text-red-700]="form.type === 'Expense'"
                  [class.border-neutral-200]="form.type !== 'Expense'"
                  [class.text-neutral-500]="form.type !== 'Expense'">
                  <span>−</span> Expense
                </button>
                <button type="button" (click)="setType('Income')"
                  class="flex items-center justify-center gap-2 rounded-xl border p-3.5 text-sm font-semibold transition"
                  [class.border-emerald-300]="form.type === 'Income'"
                  [class.bg-emerald-50]="form.type === 'Income'"
                  [class.text-emerald-700]="form.type === 'Income'"
                  [class.border-neutral-200]="form.type !== 'Income'"
                  [class.text-neutral-500]="form.type !== 'Income'">
                  <span>+</span> Income
                </button>
              </div>
            </div>

            <div>
              <label class="mb-2 block text-xs font-semibold text-neutral-700">Choose category</label>
              <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
                @for (category of filteredCategories; track category.id) {
                  <button type="button" (click)="form.categoryId = category.id"
                    class="rounded-xl border px-3 py-3 text-left text-sm transition"
                    [class.border-blue-500]="form.categoryId === category.id"
                    [class.bg-blue-50]="form.categoryId === category.id"
                    [class.text-blue-700]="form.categoryId === category.id"
                    [class.border-neutral-200]="form.categoryId !== category.id"
                    [class.text-neutral-600]="form.categoryId !== category.id">
                    <span class="block font-semibold">{{ category.name }}</span>
                    <span class="mt-1 block text-xs opacity-60">{{ form.type }}</span>
                  </button>
                }
              </div>
              @if (filteredCategories.length === 0) {
                <p class="mt-2 text-sm text-neutral-500">No categories available for this transaction type.</p>
              }
              @if (submitted && !form.categoryId) {
                <p class="mt-2 text-xs text-red-600">Please select a category.</p>
              }
            </div>

            <div>
              <label class="mb-2 block text-xs font-semibold text-neutral-700">Description</label>
              <input name="description" [(ngModel)]="form.description"
                class="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                placeholder="e.g. Monthly groceries" required>
              @if (submitted && !form.description.trim()) {
                <p class="mt-1 text-xs text-red-600">Please enter a description.</p>
              }
            </div>
            <div>
              <label class="mb-2 block text-xs font-semibold text-neutral-700">Amount (PKR)</label>
              <div class="flex items-center rounded-xl border border-neutral-200 px-4 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <span class="text-sm font-semibold text-neutral-400">PKR</span>
                <input name="amount" type="number" min="0.01" step="0.01" [(ngModel)]="form.amount"
                  class="w-full border-0 bg-transparent px-3 py-3 text-sm outline-none"
                  placeholder="0.00" required>
              </div>
              @if (submitted && form.amount <= 0) {
                <p class="mt-1 text-xs text-red-600">Enter an amount greater than zero.</p>
              }
            </div>

            <div>
              <label class="mb-2 block text-xs font-semibold text-neutral-700">Date</label>
              <input name="transactionDate" type="date" [(ngModel)]="form.transactionDate" required
                class="w-full rounded-xl border border-neutral-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
            </div>

          </form>
        </div>

        <footer class="flex shrink-0 gap-3 border-t border-neutral-100 bg-white px-5 py-4">
          <button type="button" (click)="closeDrawer()"
            class="flex-1 rounded-xl border border-neutral-200 px-4 py-3 text-sm font-semibold text-neutral-600 hover:bg-neutral-50">Cancel</button>
          <button type="submit" form="transactionForm" [disabled]="saving"
            class="flex-1 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50">
            {{ saving ? 'Saving...' : editing ? 'Update transaction' : 'Save transaction' }}
          </button>
        </footer>
      </aside>
    }
  `
})
export class TransactionsComponent implements OnInit {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private api = environment.apiUrl;

  transactions: Transaction[] = [];
  // Filtered + sorted list shown in the table. Recomputed by applyView().
  filteredTransactions: Transaction[] = [];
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
  filterType = 'All';

  // Sorting (default: newest first)
  sortKey: SortKey = 'transactionDate';
  sortDir: SortDir = 'desc';

  form = this.emptyForm();

  private emptyForm() {
    return {
      type: 'Expense',
      categoryId: '',
      amount: 0,
      description: '',
      transactionDate: new Date().toISOString().slice(0, 10)
    };
  }

  get filteredCategories(): Category[] {
    return this.categories.filter(c => c.type === this.form.type);
  }

  get totalIncome(): number {
    return this.transactions.filter(t => t.type === 'Income')
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }

  get totalExpenses(): number {
    return this.transactions.filter(t => t.type === 'Expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }

  ngOnInit(): void {
    this.loadData();
  }

  /** Rebuilds the filtered and sorted list. Call whenever data, filter or sort changes. */
  applyView(): void {
    const list = this.filterType === 'All'
      ? [...this.transactions]
      : this.transactions.filter(t => t.type === this.filterType);

    const dir = this.sortDir === 'asc' ? 1 : -1;
    const key = this.sortKey;

    this.filteredTransactions = list.sort((a, b) => {
      let result: number;

      if (key === 'amount') {
        result = Number(a.amount) - Number(b.amount);
      } else if (key === 'transactionDate') {
        const aTime = new Date(a.transactionDate).getTime() || 0;
        const bTime = new Date(b.transactionDate).getTime() || 0;
        result = aTime - bTime;
      } else {
        result = (a[key] || '').toString().localeCompare((b[key] || '').toString(), undefined, {
          sensitivity: 'base'
        });
      }

      return result * dir;
    });
  }

  sortBy(key: SortKey): void {
    if (this.sortKey === key) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      // Dates and amounts feel natural newest/largest first; text starts A-Z
      this.sortDir = key === 'transactionDate' || key === 'amount' ? 'desc' : 'asc';
    }
    this.applyView();
    this.cdr.detectChanges();
  }

  sortIcon(key: SortKey): string {
    if (this.sortKey !== key) return '↕';
    return this.sortDir === 'asc' ? '↑' : '↓';
  }

  ariaSort(key: SortKey): 'ascending' | 'descending' | 'none' {
    if (this.sortKey !== key) return 'none';
    return this.sortDir === 'asc' ? 'ascending' : 'descending';
  }

  loadData(): void {
    this.loading = true;
    this.pageError = '';

    this.http.get<Transaction[]>(`${this.api}/transactions`).subscribe({
      next: data => {
        this.transactions = data;
        this.applyView();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.pageError = 'Unable to load transactions. Please check the API.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });

    this.http.get<Category[]>(`${this.api}/categories`).subscribe({
      next: data => {
        this.categories = data;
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

  openEdit(transaction: Transaction): void {
    this.editing = true;
    this.editingId = transaction.id;
    this.form = {
      type: transaction.type,
      categoryId: transaction.categoryId,
      amount: Number(transaction.amount),
      description: transaction.description || '',
      transactionDate: transaction.transactionDate?.slice(0, 10)
    };
    this.drawerError = '';
    this.submitted = false;
    this.drawerOpen = true;
  }

  closeDrawer(): void {
    if (this.saving) return;
    this.drawerOpen = false;
  }

  setType(type: string): void {
    this.form.type = type;
    if (!this.filteredCategories.some(c => c.id === this.form.categoryId)) {
      this.form.categoryId = '';
    }
  }

  saveTransaction(): void {
    this.submitted = true;
    this.drawerError = '';

    if (!this.form.categoryId || this.form.amount <= 0 || !this.form.transactionDate || !this.form.description.trim()) {
      this.drawerError = 'Please complete all required fields correctly.';
      return;
    }

    this.saving = true;
    const payload = {
      categoryId: this.form.categoryId,
      amount: Number(this.form.amount),
      description: this.form.description.trim(),
      transactionDate: this.form.transactionDate
    };

    const wasEditing = this.editing;
    const request = wasEditing
      ? this.http.put(`${this.api}/transactions/${this.editingId}`, payload)
      : this.http.post(`${this.api}/transactions`, payload);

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
            ? 'Transaction updated successfully.'
            : 'Transaction added successfully.';
          this.loadData();
        },
        error: err => {
          this.drawerError = err.error?.message || err.error?.title || 'Unable to save transaction.';
          this.cdr.detectChanges();
        }
      });
  }

  deleteTransaction(id: string): void {
    if (!confirm('Are you sure you want to delete this transaction?')) return;

    this.http.delete(`${this.api}/transactions/${id}`).subscribe({
      next: () => {
        this.success = 'Transaction deleted successfully.';
        this.loadData();
      },
      error: () => {
        this.pageError = 'Unable to delete transaction.';
        this.cdr.detectChanges();
      }
    });
  }
}
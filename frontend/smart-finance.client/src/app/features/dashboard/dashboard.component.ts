import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

interface DashboardTransaction {
  id: string;
  categoryId: string;
  categoryName: string;
  type: 'Income' | 'Expense';
  amount: number;
  description: string;
  transactionDate: string;
}

interface DashboardData {
  month: number;
  year: number;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  savingsRate: number;
  monthlyTrends: {
    month: number;
    year: number;
    label: string;
    income: number;
    expenses: number;
  }[];
  expenseBreakdown: {
    categoryId: string;
    categoryName: string;
    amount: number;
    percentage: number;
  }[];
  recentTransactions: DashboardTransaction[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe, RouterLink],
  template: `
    <main class="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
      <div class="mx-auto max-w-7xl">

        <header class="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wider text-blue-600">FINANCIAL OVERVIEW</p>
            <h1 class="mt-2 font-heading text-2xl font-bold text-slate-900 md:text-3xl">Dashboard</h1>
            <p class="mt-1 text-sm text-slate-500">Track your money, spending and savings in one place.</p>
          </div>

          <div class="flex gap-2">
            <select [(ngModel)]="selectedMonth" (ngModelChange)="loadDashboard()"
              class="rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500">
              @for (m of months; track m.value) {
                <option [ngValue]="m.value">{{ m.label }}</option>
              }
            </select>

            <select [(ngModel)]="selectedYear" (ngModelChange)="loadDashboard()"
              class="rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500">
              @for (y of years; track y) {
                <option [ngValue]="y">{{ y }}</option>
              }
            </select>
          </div>
        </header>

        @if (error) {
          <div class="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {{ error }}
          </div>
        }

        @if (loading) {
          <section class="mb-6 flex flex-wrap gap-3">
            @for (item of [1,2,3,4]; track item) {
              <div class="h-10 w-44 animate-pulse rounded-full border border-neutral-200 bg-white"></div>
            }
          </section>

          <div class="grid gap-5 lg:grid-cols-5">
            <div class="h-80 animate-pulse rounded-2xl border border-neutral-200 bg-white lg:col-span-3"></div>
            <div class="h-80 animate-pulse rounded-2xl border border-neutral-200 bg-white lg:col-span-2"></div>
          </div>
        } @else if (data) {

          <!-- Stats pills -->
          <section class="mb-6 flex flex-wrap gap-3">
            <div class="inline-flex items-center gap-2.5 rounded-full border border-neutral-200 bg-white px-4 py-2 shadow-sm">
              <span class="h-2 w-2 rounded-full"
                [class.bg-neutral-800]="data.balance >= 0"
                [class.bg-red-500]="data.balance < 0"></span>
              <span class="text-sm text-neutral-500">Balance</span>
              <span class="text-sm font-bold"
                [class.text-neutral-900]="data.balance >= 0"
                [class.text-red-600]="data.balance < 0">
                {{ data.balance | currency:'PKR':'symbol':'1.0-0' }}
              </span>
            </div>

            <div class="inline-flex items-center gap-2.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 shadow-sm">
              <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
              <span class="text-sm text-emerald-700">Income</span>
              <span class="text-sm font-bold text-emerald-700">{{ data.totalIncome | currency:'PKR':'symbol':'1.0-0' }}</span>
            </div>

            <div class="inline-flex items-center gap-2.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 shadow-sm">
              <span class="h-2 w-2 rounded-full bg-red-500"></span>
              <span class="text-sm text-red-700">Expenses</span>
              <span class="text-sm font-bold text-red-700">{{ data.totalExpenses | currency:'PKR':'symbol':'1.0-0' }}</span>
            </div>

            <div class="inline-flex items-center gap-2.5 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 shadow-sm">
              <span class="h-2 w-2 rounded-full bg-blue-500"></span>
              <span class="text-sm text-blue-700">Savings rate</span>
              <span class="text-sm font-bold text-blue-700">{{ data.savingsRate | number:'1.1-1' }}%</span>
            </div>
          </section>

          <!-- Charts -->
          <section class="grid gap-5 lg:grid-cols-5">

            <article class="rounded-2xl border border-neutral-200 bg-white p-5 md:p-6 lg:col-span-3">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 class="font-bold text-neutral-900">Income vs expenses</h2>
                  <p class="mt-1 text-xs text-neutral-500">Monthly comparison over the last six months</p>
                </div>
                <div class="flex gap-4 text-xs text-neutral-500">
                  <span class="flex items-center gap-1.5">
                    <span class="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>Income
                  </span>
                  <span class="flex items-center gap-1.5">
                    <span class="h-2.5 w-2.5 rounded-full bg-red-400"></span>Expenses
                  </span>
                </div>
              </div>

              @if (data.monthlyTrends.length) {
                <div class="mt-8 flex h-60 items-end gap-3 border-b border-neutral-100 sm:gap-5">
                  @for (trend of data.monthlyTrends; track trend.year + '-' + trend.month) {
                    <div class="flex h-full flex-1 items-end justify-center gap-1.5">
                      <div class="w-full max-w-7 rounded-t-lg bg-emerald-500 transition-all duration-500"
                        [style.height.%]="barHeight(trend.income)"
                        [title]="'Income: ' + trend.income"></div>
                      <div class="w-full max-w-7 rounded-t-lg bg-red-400 transition-all duration-500"
                        [style.height.%]="barHeight(trend.expenses)"
                        [title]="'Expenses: ' + trend.expenses"></div>
                    </div>
                  }
                </div>
                <div class="mt-3 flex gap-3 sm:gap-5">
                  @for (trend of data.monthlyTrends; track trend.year + '-' + trend.month) {
                    <span class="flex-1 text-center text-xs font-medium text-neutral-500">{{ trend.label }}</span>
                  }
                </div>
              } @else {
                <p class="py-16 text-center text-sm text-neutral-500">No monthly data available.</p>
              }
            </article>

            <article class="rounded-2xl border border-neutral-200 bg-white p-5 md:p-6 lg:col-span-2">
              <div>
                <h2 class="font-bold text-neutral-900">Expense breakdown</h2>
                <p class="mt-1 text-xs text-neutral-500">Where your money went this month</p>
              </div>

              @if (data.expenseBreakdown.length) {
                <div class="mt-6 flex justify-center">
                  <div class="relative h-44 w-44 shrink-0">
                    <svg viewBox="0 0 42 42" class="h-full w-full -rotate-90">
                      <circle cx="21" cy="21" r="15.915" fill="none" stroke="#F5F5F5" stroke-width="5"></circle>
                      @for (item of data.expenseBreakdown; track item.categoryId; let i = $index) {
                        <circle cx="21" cy="21" r="15.915" fill="none"
                          [attr.stroke]="chartColors[i % chartColors.length]"
                          stroke-width="5"
                          [attr.stroke-dasharray]="donutDash(item.percentage)"
                          [attr.stroke-dashoffset]="donutOffset(i)"></circle>
                      }
                    </svg>
                    <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span class="text-[11px] text-neutral-500">Total spent</span>
                      <strong class="mt-0.5 text-sm font-bold text-neutral-900">
                        {{ data.totalExpenses | currency:'PKR':'symbol':'1.0-0' }}
                      </strong>
                    </div>
                  </div>
                </div>

                <ul class="mt-6 space-y-3">
                  @for (item of data.expenseBreakdown; track item.categoryId; let i = $index) {
                    <li class="flex items-center justify-between gap-3">
                      <div class="flex min-w-0 items-center gap-2.5">
                        <span class="h-2.5 w-2.5 shrink-0 rounded-full"
                          [style.background]="chartColors[i % chartColors.length]"></span>
                        <span class="truncate text-sm text-neutral-600">{{ item.categoryName }}</span>
                      </div>
                      <div class="shrink-0 text-right">
                        <span class="text-sm font-bold text-neutral-900">{{ item.amount | currency:'PKR':'symbol':'1.0-0' }}</span>
                        <span class="ml-2 text-xs text-neutral-400">{{ item.percentage | number:'1.0-0' }}%</span>
                      </div>
                    </li>
                  }
                </ul>
              } @else {
                <div class="flex h-52 items-center justify-center text-center">
                  <p class="text-sm text-neutral-500">No expenses recorded for this month.</p>
                </div>
              }
            </article>
          </section>

          <!-- Recent transactions -->
          <section class="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
            <div class="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 p-5">
              <div>
                <h2 class="font-bold text-neutral-900">Recent transactions</h2>
                <p class="mt-1 text-xs text-neutral-500">Your latest financial activity</p>
              </div>
              <a routerLink="/transactions"
                class="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50">
                View all
              </a>
            </div>

            @if (data.recentTransactions.length) {
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead class="bg-neutral-50 text-xs uppercase tracking-wide text-neutral-500">
                    <tr>
                      <th class="px-5 py-4 font-semibold">Description</th>
                      <th class="px-5 py-4 font-semibold">Category</th>
                      <th class="px-5 py-4 font-semibold">Date</th>
                      <th class="px-5 py-4 font-semibold">Type</th>
                      <th class="px-5 py-4 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-neutral-100">
                    @for (t of data.recentTransactions; track t.id) {
                      <tr class="transition hover:bg-neutral-50">
                        <td class="px-5 py-4 font-semibold text-neutral-800">{{ t.description || 'Transaction' }}</td>
                        <td class="px-5 py-4 text-neutral-500">{{ t.categoryName || 'Uncategorized' }}</td>
                        <td class="px-5 py-4 text-neutral-500">{{ t.transactionDate | date:'mediumDate' }}</td>
                        <td class="px-5 py-4">
                          <span class="rounded-full px-3 py-1 text-xs font-semibold"
                            [class.bg-emerald-50]="t.type === 'Income'"
                            [class.text-emerald-700]="t.type === 'Income'"
                            [class.bg-red-50]="t.type === 'Expense'"
                            [class.text-red-700]="t.type === 'Expense'">
                            {{ t.type }}
                          </span>
                        </td>
                        <td class="px-5 py-4 text-right font-bold"
                          [class.text-emerald-600]="t.type === 'Income'"
                          [class.text-red-600]="t.type === 'Expense'">
                          {{ t.type === 'Income' ? '+' : '-' }}{{ t.amount | currency:'PKR':'symbol':'1.0-0' }}
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else {
              <div class="p-14 text-center">
                <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-neutral-100 text-2xl text-neutral-400">↗</div>
                <h3 class="mt-4 font-bold text-neutral-800">No transactions found</h3>
                <p class="mt-1 text-sm text-neutral-500">Nothing was recorded for this month.</p>
              </div>
            }
          </section>
        }
      </div>
    </main>
  `
})
export class DashboardComponent implements OnInit {
  private readonly storageKey = 'smartfinance_dashboard_demo';

  data: DashboardData | null = null;
  loading = true;
  error = '';

  selectedMonth = new Date().getMonth() + 1;
  selectedYear = new Date().getFullYear();

  private transactions: DashboardTransaction[] = [];

  chartColors = [
    '#2563EB', '#0F172A', '#60A5FA', '#64748B',
    '#1D4ED8', '#94A3B8', '#93C5FD', '#334155'
  ];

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

  years = Array.from(
    { length: 6 },
    (_, i) => new Date().getFullYear() - i
  );

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.error = '';

    try {
      this.transactions = this.getStoredTransactions();
      this.buildDashboard();
    } catch {
      this.error = 'Unable to load dashboard data.';
      this.data = null;
    }

    this.loading = false;
  }

  private getStoredTransactions(): DashboardTransaction[] {
    const saved = localStorage.getItem(this.storageKey);

    if (saved) {
      try {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed as DashboardTransaction[];
        }
      } catch {
        localStorage.removeItem(this.storageKey);
      }
    }

    const generated = this.generateDummyTransactions();
    localStorage.setItem(this.storageKey, JSON.stringify(generated));

    return generated;
  }

  private generateDummyTransactions(): DashboardTransaction[] {
    const records: DashboardTransaction[] = [];
    const today = new Date();

    const expenses = [
      { id: 'food', name: 'Food & Groceries', amount: 14500, description: 'Monthly groceries' },
      { id: 'rent', name: 'Rent', amount: 30000, description: 'House rent payment' },
      { id: 'transport', name: 'Transport', amount: 8500, description: 'Fuel and transport' },
      { id: 'utilities', name: 'Utilities', amount: 6500, description: 'Electricity and internet' },
      { id: 'shopping', name: 'Shopping', amount: 5500, description: 'Personal shopping' },
      { id: 'health', name: 'Healthcare', amount: 2500, description: 'Medical expenses' }
    ];

    for (let offset = 11; offset >= 0; offset--) {
      const date = new Date(
        today.getFullYear(),
        today.getMonth() - offset,
        1
      );

      const year = date.getFullYear();
      const month = date.getMonth();

      records.push({
        id: `salary-${year}-${month}`,
        categoryId: 'salary',
        categoryName: 'Salary',
        type: 'Income',
        amount: 125000 + (offset % 3) * 5000,
        description: 'Monthly salary',
        transactionDate: new Date(year, month, 1, 12).toISOString()
      });

      if (month % 2 === 0) {
        records.push({
          id: `freelance-${year}-${month}`,
          categoryId: 'freelance',
          categoryName: 'Freelancing',
          type: 'Income',
          amount: 18000,
          description: 'Freelance project payment',
          transactionDate: new Date(year, month, 15, 12).toISOString()
        });
      }

      expenses.forEach((expense, index) => {
        records.push({
          id: `${expense.id}-${year}-${month}`,
          categoryId: expense.id,
          categoryName: expense.name,
          type: 'Expense',
          amount: expense.amount + ((offset + index) % 4) * 500,
          description: expense.description,
          transactionDate: new Date(
            year,
            month,
            Math.min(3 + index * 4, 27),
            12
          ).toISOString()
        });
      });
    }

    return records;
  }

  private buildDashboard(): void {
    const selectedTransactions = this.transactions.filter(t => {
      const date = new Date(t.transactionDate);

      return date.getMonth() + 1 === this.selectedMonth &&
             date.getFullYear() === this.selectedYear;
    });

    const income = selectedTransactions
      .filter(t => t.type === 'Income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = selectedTransactions
      .filter(t => t.type === 'Expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalIncome = this.transactions
      .filter(t => t.type === 'Income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = this.transactions
      .filter(t => t.type === 'Expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const breakdownMap = new Map<string, {
      categoryId: string;
      categoryName: string;
      amount: number;
    }>();

    selectedTransactions
      .filter(t => t.type === 'Expense')
      .forEach(t => {
        const existing = breakdownMap.get(t.categoryId);

        if (existing) {
          existing.amount += t.amount;
        } else {
          breakdownMap.set(t.categoryId, {
            categoryId: t.categoryId,
            categoryName: t.categoryName,
            amount: t.amount
          });
        }
      });

    const expenseBreakdown = Array.from(breakdownMap.values())
      .sort((a, b) => b.amount - a.amount)
      .map(item => ({
        ...item,
        percentage: expenses > 0
          ? item.amount / expenses * 100
          : 0
      }));

    const monthlyTrends = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        this.selectedYear,
        this.selectedMonth - 6 + index,
        1
      );

      const month = date.getMonth() + 1;
      const year = date.getFullYear();

      const monthRecords = this.transactions.filter(t => {
        const transactionDate = new Date(t.transactionDate);

        return transactionDate.getMonth() + 1 === month &&
               transactionDate.getFullYear() === year;
      });

      return {
        month,
        year,
        label: date.toLocaleDateString('en-US', { month: 'short' }),
        income: monthRecords
          .filter(t => t.type === 'Income')
          .reduce((sum, t) => sum + t.amount, 0),
        expenses: monthRecords
          .filter(t => t.type === 'Expense')
          .reduce((sum, t) => sum + t.amount, 0)
      };
    });

    const recentTransactions = [...selectedTransactions]
      .sort(
        (a, b) =>
          new Date(b.transactionDate).getTime() -
          new Date(a.transactionDate).getTime()
      )
      .slice(0, 8);

    this.data = {
      month: this.selectedMonth,
      year: this.selectedYear,
      totalIncome: income,
      totalExpenses: expenses,
      balance: totalIncome - totalExpenses,
      savingsRate: income > 0
        ? ((income - expenses) / income) * 100
        : 0,
      monthlyTrends,
      expenseBreakdown,
      recentTransactions
    };
  }

  resetDemoData(): void {
    localStorage.removeItem(this.storageKey);
    this.loadDashboard();
  }

  /** Height (in %) of a column, relative to the largest value in the chart. */
  barHeight(value: number): number {
    if (!this.data?.monthlyTrends?.length) return 0;

    const max = Math.max(
      1,
      ...this.data.monthlyTrends.flatMap(t => [t.income, t.expenses])
    );

    return Math.max(2, (value / max) * 100);
  }

  donutDash(percentage: number): string {
    const value = Math.max(0, Math.min(100, percentage || 0));
    return `${value} ${100 - value}`;
  }

  donutOffset(index: number): number {
    if (!this.data) return 0;

    return -this.data.expenseBreakdown
      .slice(0, index)
      .reduce((sum, item) => sum + Math.max(0, item.percentage), 0);
  }
}
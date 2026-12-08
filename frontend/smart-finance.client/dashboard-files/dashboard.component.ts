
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
    <main class="min-h-screen bg-[#F5F7FA] px-4 py-6 sm:px-6 lg:px-8">
      <div class="mx-auto max-w-7xl">

        <header class="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
              Financial overview
            </p>
            <p class="mt-1 text-sm text-slate-500">
              Track your money, spending and savings in one place.
            </p>
          </div>

          <div class="flex gap-2">
            <select [(ngModel)]="selectedMonth" (ngModelChange)="loadDashboard()"
              class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 shadow-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100">
              @for (m of months; track m.value) {
                <option [ngValue]="m.value">{{ m.label }}</option>
              }
            </select>

            <select [(ngModel)]="selectedYear" (ngModelChange)="loadDashboard()"
              class="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 shadow-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100">
              @for (y of years; track y) {
                <option [ngValue]="y">{{ y }}</option>
              }
            </select>
          </div>
        </header>

        @if (error) {
          <div class="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
            {{ error }}
          </div>
        }

        @if (loading) {
          <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            @for (item of [1,2,3,4]; track item) {
              <div class="animate-pulse rounded-xl border border-slate-200 bg-white p-5">
                <div class="h-3 w-24 rounded bg-slate-100"></div>
                <div class="mt-5 h-7 w-36 rounded bg-slate-100"></div>
                <div class="mt-3 h-3 w-28 rounded bg-slate-100"></div>
              </div>
            }
          </section>
        } @else if (data) {

          <!-- KPI Cards -->
          <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <article class="group rounded-xl border border-slate-200 border-l-4 border-l-slate-800 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
              <div class="flex items-center justify-between">
                <p class="text-xs font-semibold text-slate-500">Total balance</p>
                <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-lg font-semibold text-slate-700">₨</span>
              </div>
              <p class="mt-5 text-2xl font-bold tracking-tight text-slate-900">
                {{ data.balance | currency:'PKR':'symbol':'1.0-0' }}
              </p>
              <p class="mt-2 text-[11px] text-slate-400">All-time income minus expenses</p>
            </article>

            <article class="group rounded-xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
              <div class="flex items-center justify-between">
                <p class="text-xs font-semibold text-slate-500">Total income</p>
                <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-lg font-bold text-emerald-700">↗</span>
              </div>
              <p class="mt-5 text-2xl font-bold tracking-tight text-emerald-700">
                {{ data.totalIncome | currency:'PKR':'symbol':'1.0-0' }}
              </p>
              <p class="mt-2 text-[11px] text-slate-400">Income for selected month</p>
            </article>

            <article class="group rounded-xl border border-slate-200 border-l-4 border-l-rose-500 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
              <div class="flex items-center justify-between">
                <p class="text-xs font-semibold text-slate-500">Total expenses</p>
                <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-lg font-bold text-rose-600">↘</span>
              </div>
              <p class="mt-5 text-2xl font-bold tracking-tight text-rose-600">
                {{ data.totalExpenses | currency:'PKR':'symbol':'1.0-0' }}
              </p>
              <p class="mt-2 text-[11px] text-slate-400">Expenses for selected month</p>
            </article>

            <article class="group rounded-xl border border-slate-200 border-l-4 border-l-teal-500 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
              <div class="flex items-center justify-between">
                <p class="text-xs font-semibold text-slate-500">Savings rate</p>
                <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-lg font-bold text-teal-700">%</span>
              </div>
              <p class="mt-5 text-2xl font-bold tracking-tight text-slate-900">
                {{ data.savingsRate | number:'1.1-1' }}%
              </p>
              <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div class="h-full rounded-full bg-teal-600 transition-all duration-500"
                  [style.width.%]="clamp(data.savingsRate)"></div>
              </div>
            </article>
          </section>

          <!-- Monthly comparison and expense breakdown -->
          <section class="mt-6 grid gap-5 xl:grid-cols-2">

            <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 class="text-sm font-bold text-slate-900">Income vs expenses</h2>
                  <p class="mt-1 text-xs text-slate-400">Monthly comparison over six months</p>
                </div>
                <div class="flex gap-3 text-[11px] text-slate-500">
                  <span class="flex items-center gap-1.5">
                    <span class="h-2 w-2 rounded-sm bg-teal-600"></span>Income
                  </span>
                  <span class="flex items-center gap-1.5">
                    <span class="h-2 w-2 rounded-sm bg-rose-400"></span>Expenses
                  </span>
                </div>
              </div>

              @if (data.monthlyTrends.length) {
                <div class="mt-7 space-y-6">
                  @for (trend of data.monthlyTrends; track trend.year + '-' + trend.month) {
                    <div>
                      <div class="mb-2 flex items-center justify-between gap-3">
                        <span class="w-12 text-xs font-semibold text-slate-600">{{ trend.label }}</span>
                        <span class="text-[10px] text-slate-400">
                          {{ trend.income + trend.expenses | currency:'PKR':'symbol':'1.0-0' }}
                        </span>
                      </div>
                      <div class="space-y-2">
                        <div class="h-2.5 overflow-hidden rounded-full bg-slate-100">
                          <div class="h-full rounded-full bg-teal-600 transition-all duration-500"
                            [style.width.%]="barWidth(trend.income)"></div>
                        </div>
                        <div class="h-2.5 overflow-hidden rounded-full bg-slate-100">
                          <div class="h-full rounded-full bg-rose-400 transition-all duration-500"
                            [style.width.%]="barWidth(trend.expenses)"></div>
                        </div>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <p class="py-16 text-center text-xs text-slate-400">No monthly trend data available.</p>
              }
            </article>

            <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Expense breakdown</h2>
                <p class="mt-1 text-xs text-slate-400">Distribution of spending by category</p>
              </div>

              @if (data.expenseBreakdown.length) {
                <div class="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:justify-around">
                  <div class="relative h-48 w-48 shrink-0">
                    <svg viewBox="0 0 42 42" class="h-full w-full -rotate-90">
                      <circle cx="21" cy="21" r="15.915" fill="none" stroke="#F1F5F9" stroke-width="5"></circle>
                      @for (item of data.expenseBreakdown; track item.categoryId; let i = $index) {
                        <circle cx="21" cy="21" r="15.915" fill="none"
                          [attr.stroke]="chartColors[i % chartColors.length]"
                          stroke-width="5"
                          [attr.stroke-dasharray]="donutDash(item.percentage)"
                          [attr.stroke-dashoffset]="donutOffset(i)"
                          stroke-linecap="round"></circle>
                      }
                    </svg>
                    <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
                      <span class="text-[10px] font-medium text-slate-400">Total expenses</span>
                      <strong class="mt-1 text-sm font-bold text-slate-900">
                        {{ data.totalExpenses | currency:'PKR':'symbol':'1.0-0' }}
                      </strong>
                    </div>
                  </div>

                  <div class="w-full space-y-4">
                    @for (item of data.expenseBreakdown; track item.categoryId; let i = $index) {
                      <div class="flex items-center justify-between gap-3">
                        <div class="flex min-w-0 items-center gap-2.5">
                          <span class="h-2.5 w-2.5 shrink-0 rounded-sm"
                            [style.background]="chartColors[i % chartColors.length]"></span>
                          <span class="truncate text-xs font-medium text-slate-600">{{ item.categoryName }}</span>
                        </div>
                        <div class="shrink-0 text-right">
                          <p class="text-xs font-bold text-slate-800">{{ item.percentage | number:'1.0-1' }}%</p>
                          <p class="text-[10px] text-slate-400">{{ item.amount | currency:'PKR':'symbol':'1.0-0' }}</p>
                        </div>
                      </div>
                    }
                  </div>
                </div>
              } @else {
                <div class="flex h-52 items-center justify-center text-center">
                  <p class="text-xs text-slate-400">No expenses recorded for this month.</p>
                </div>
              }
            </article>
          </section>

          <!-- Financial trend -->
          <section class="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Financial trend</h2>
                <p class="mt-1 text-xs text-slate-400">Income and expenses across the last six months</p>
              </div>
              <div class="flex gap-3 text-[11px] text-slate-500">
                <span class="flex items-center gap-1.5">
                  <span class="h-2 w-2 rounded-full bg-teal-600"></span>Income
                </span>
                <span class="flex items-center gap-1.5">
                  <span class="h-2 w-2 rounded-full bg-rose-400"></span>Expenses
                </span>
              </div>
            </div>

            @if (data.monthlyTrends.length) {
              <div class="mt-5">
                <svg viewBox="0 0 100 65" preserveAspectRatio="none" class="h-48 w-full overflow-visible">
                  <line x1="5" y1="10" x2="95" y2="10" stroke="#E2E8F0" stroke-dasharray="1 2"/>
                  <line x1="5" y1="30" x2="95" y2="30" stroke="#E2E8F0" stroke-dasharray="1 2"/>
                  <line x1="5" y1="50" x2="95" y2="50" stroke="#E2E8F0" stroke-dasharray="1 2"/>
                  <polyline [attr.points]="trendPoints('income')" fill="none" stroke="#0D9488" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  <polyline [attr.points]="trendPoints('expenses')" fill="none" stroke="#FB7185" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                  @for (point of trendCoordinates('income'); track $index) {
                    <circle [attr.cx]="point.x" [attr.cy]="point.y" r="1.7" fill="#0D9488"/>
                  }
                  @for (point of trendCoordinates('expenses'); track $index) {
                    <circle [attr.cx]="point.x" [attr.cy]="point.y" r="1.7" fill="#FB7185"/>
                  }
                </svg>
                <div class="mt-2 flex justify-between gap-2">
                  @for (trend of data.monthlyTrends; track $index) {
                    <span class="flex-1 text-center text-[10px] font-medium text-slate-400">{{ trend.label }}</span>
                  }
                </div>
              </div>
            } @else {
              <p class="py-16 text-center text-xs text-slate-400">No trend data available.</p>
            }
          </section>

          <!-- Recent transactions -->
          <section class="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div class="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Recent transactions</h2>
                <p class="mt-1 text-xs text-slate-400">Your latest financial activity</p>
              </div>
              <a routerLink="/transactions"
                class="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-teal-600 hover:bg-teal-50 hover:text-teal-700">
                View all
              </a>
            </div>

            @if (data.recentTransactions.length) {
              <div class="overflow-x-auto">
                <table class="w-full min-w-[600px] text-left text-xs">
                  <thead class="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-400">
                    <tr>
                      <th class="px-5 py-3.5 font-semibold">Description</th>
                      <th class="px-5 py-3.5 font-semibold">Category</th>
                      <th class="px-5 py-3.5 font-semibold">Date</th>
                      <th class="px-5 py-3.5 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    @for (t of data.recentTransactions; track t.id) {
                      <tr class="transition hover:bg-slate-50">
                        <td class="px-5 py-4 font-semibold text-slate-800">{{ t.description }}</td>
                        <td class="px-5 py-4 text-slate-500">{{ t.categoryName }}</td>
                        <td class="px-5 py-4 text-slate-500">{{ t.transactionDate | date:'mediumDate' }}</td>
                        <td class="px-5 py-4 text-right font-bold"
                          [class.text-emerald-700]="t.type === 'Income'"
                          [class.text-rose-600]="t.type === 'Expense'">
                          {{ t.type === 'Income' ? '+' : '-' }}
                          {{ t.amount | currency:'PKR':'symbol':'1.0-0' }}
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            } @else {
              <p class="p-10 text-center text-xs text-slate-400">No transactions available.</p>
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
    '#0F766E', '#64748B', '#0D9488', '#94A3B8',
    '#334155', '#14B8A6', '#475569', '#5EEAD4'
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

  clamp(value: number): number {
    return Math.max(0, Math.min(100, value || 0));
  }

  barWidth(value: number): number {
    if (!this.data?.monthlyTrends?.length) return 0;

    const max = Math.max(
      1,
      ...this.data.monthlyTrends.flatMap(t => [
        t.income,
        t.expenses
      ])
    );

    return Math.max(0, value / max * 100);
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

  trendCoordinates(
    key: 'income' | 'expenses'
  ): { x: number; y: number }[] {
    const trends = this.data?.monthlyTrends || [];

    const max = Math.max(
      1,
      ...trends.flatMap(t => [t.income, t.expenses])
    );

    return trends.map((trend, index) => ({
      x: trends.length === 1
        ? 50
        : 5 + index * (90 / (trends.length - 1)),
      y: 55 - (Math.max(0, trend[key]) / max) * 48
    }));
  }

  trendPoints(key: 'income' | 'expenses'): string {
    return this.trendCoordinates(key)
      .map(point => `${point.x},${point.y}`)
      .join(' ');
  }
}

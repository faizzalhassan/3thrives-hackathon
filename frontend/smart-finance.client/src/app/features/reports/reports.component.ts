import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface ReportData {
  startDate: string;
  endDate: string;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  transactionCount: number;
  categoryBreakdown: {
    category: string;
    amount: number;
    transactionCount: number;
  }[];
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  template: `
    <main class="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
      <div class="mx-auto max-w-7xl">

        <header class="mb-8">
          <p class="text-xs font-semibold uppercase tracking-wider text-blue-600">FINANCIAL INSIGHTS</p>
          <h1 class="mt-2 font-heading text-2xl font-bold text-slate-900 md:text-3xl">Reports & Analytics</h1>
          <p class="mt-1 text-sm text-slate-500">Understand your financial activity and spending patterns.</p>
        </header>

        @if (loading) {
          <section class="mb-6 flex flex-wrap gap-3">
            @for (item of [1,2,3,4]; track item) {
              <div class="h-10 w-44 animate-pulse rounded-full border border-slate-200 bg-white"></div>
            }
          </section>
        } @else if (report) {
          <!-- Stats pills -->
          <section class="mb-6 flex flex-wrap gap-3">
            <div class="inline-flex items-center gap-2.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 shadow-sm">
              <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
              <span class="text-sm text-emerald-700">Income</span>
              <span class="text-sm font-bold text-emerald-700">{{ report.totalIncome | currency:'PKR':'symbol':'1.0-0' }}</span>
            </div>

            <div class="inline-flex items-center gap-2.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 shadow-sm">
              <span class="h-2 w-2 rounded-full bg-rose-500"></span>
              <span class="text-sm text-rose-700">Expenses</span>
              <span class="text-sm font-bold text-rose-700">{{ report.totalExpenses | currency:'PKR':'symbol':'1.0-0' }}</span>
            </div>

            <div class="inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-2 shadow-sm">
              <span class="h-2 w-2 rounded-full"
                [class.bg-emerald-500]="report.balance >= 0"
                [class.bg-rose-500]="report.balance < 0"></span>
              <span class="text-sm text-slate-500">Net balance</span>
              <span class="text-sm font-bold"
                [class.text-slate-900]="report.balance >= 0"
                [class.text-rose-600]="report.balance < 0">{{ report.balance | currency:'PKR':'symbol':'1.0-0' }}</span>
            </div>

            <div class="inline-flex items-center gap-2.5 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 shadow-sm">
              <span class="h-2 w-2 rounded-full bg-blue-500"></span>
              <span class="text-sm text-blue-700">Transactions</span>
              <span class="text-sm font-bold text-blue-700">{{ report.transactionCount }}</span>
            </div>
          </section>
        }

        <section class="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
          <div class="mb-4">
            <h2 class="font-heading text-base font-bold text-slate-900">Report filters</h2>
            <p class="mt-1 text-xs text-slate-500">Choose a date range for your financial report.</p>
          </div>

          <div class="flex flex-wrap items-end gap-4">
            <div class="min-w-0 flex-1 sm:min-w-40">
              <label class="mb-2 block text-xs font-semibold text-slate-700">Start date</label>
              <input type="date" [(ngModel)]="startDate"
                class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
            </div>

            <div class="min-w-0 flex-1 sm:min-w-40">
              <label class="mb-2 block text-xs font-semibold text-slate-700">End date</label>
              <input type="date" [(ngModel)]="endDate"
                class="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
            </div>

            <div class="flex w-full gap-2 sm:w-auto">
              <button (click)="loadReport()" [disabled]="loading"
                class="flex-1 rounded-xl bg-black px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50 sm:flex-none">
                {{ loading ? 'Generating...' : 'Generate report' }}
              </button>

              <button (click)="exportCsv()" [disabled]="exporting"
                class="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 sm:flex-none">
                {{ exporting ? 'Exporting...' : 'Export CSV' }}
              </button>
            </div>
          </div>
        </section>

        @if (error) {
          <div class="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {{ error }}
          </div>
        }

        @if (!loading && report) {

          <div class="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 class="font-heading text-base font-bold text-slate-900">Financial overview</h2>
              <p class="mt-1 text-xs text-slate-500">
                {{ report.startDate | date:'mediumDate' }} – {{ report.endDate | date:'mediumDate' }}
              </p>
            </div>
          </div>

          <section class="rounded-2xl border border-slate-200 bg-white p-5 md:p-6">
            <div class="mb-6">
              <h2 class="font-heading text-base font-bold text-slate-900">Expense breakdown</h2>
              <p class="mt-1 text-xs text-slate-500">Spending grouped by category</p>
            </div>

            @if (!report.categoryBreakdown.length) {
              <div class="py-12 text-center">
                <p class="text-sm font-semibold text-slate-700">No expense data available</p>
                <p class="mt-1 text-xs text-slate-500">Try selecting another date range.</p>
              </div>
            } @else {
              <div class="space-y-6">
                @for (item of report.categoryBreakdown; track item.category) {
                  <div>
                    <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p class="text-sm font-semibold text-slate-800">{{ item.category }}</p>
                        <p class="mt-1 text-xs text-slate-400">
                          {{ item.transactionCount }} transactions
                        </p>
                      </div>
                      <div class="text-right">
                        <p class="text-sm font-bold text-slate-900">
                          {{ item.amount | currency:'PKR':'symbol':'1.0-0' }}
                        </p>
                        <p class="mt-1 text-xs text-slate-400">
                          {{ categoryPercentage(item.amount) | number:'1.0-1' }}%
                        </p>
                      </div>
                    </div>

                    <div class="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div class="h-full rounded-full bg-blue-600 transition-all duration-500"
                        [style.width.%]="categoryPercentage(item.amount)"></div>
                    </div>
                  </div>
                }
              </div>
            }
          </section>
        }
      </div>
    </main>
  `
})
export class ReportsComponent implements OnInit {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private api = environment.apiUrl;

  report: ReportData | null = null;
  loading = false;
  exporting = false;
  error = '';

  private today = new Date();

  startDate = new Date(
    this.today.getFullYear(),
    this.today.getMonth(),
    1
  ).toISOString().slice(0, 10);

  endDate = this.today.toISOString().slice(0, 10);

  ngOnInit(): void {
    this.loadReport();
  }

  loadReport(): void {
    if (!this.startDate || !this.endDate) {
      this.error = 'Please select both dates.';
      return;
    }

    if (this.startDate > this.endDate) {
      this.error = 'Start date cannot be after end date.';
      return;
    }

    this.loading = true;
    this.error = '';

    const params = new HttpParams()
      .set('startDate', this.startDate)
      .set('endDate', this.endDate);

    this.http.get<ReportData>(`${this.api}/reports`, { params }).subscribe({
      next: result => {
        this.report = result;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: err => {
        this.error = err.error?.message || err.error?.title || 'Unable to generate report.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  categoryPercentage(amount: number): number {
    if (!this.report || this.report.totalExpenses <= 0) return 0;
    return Math.min(100, amount / this.report.totalExpenses * 100);
  }

  exportCsv(): void {
    if (!this.startDate || !this.endDate || this.startDate > this.endDate) {
      this.error = 'Please select a valid date range before exporting.';
      return;
    }

    this.exporting = true;
    this.error = '';

    const params = new HttpParams()
      .set('startDate', this.startDate)
      .set('endDate', this.endDate);

    this.http.get(`${this.api}/reports/export`, {
      params,
      responseType: 'blob'
    }).subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `finance-report-${this.startDate}-${this.endDate}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        this.exporting = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Unable to export CSV report.';
        this.exporting = false;
        this.cdr.detectChanges();
      }
    });
  }
}
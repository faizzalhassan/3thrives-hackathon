import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  remainingAmount: number;
  progressPercentage: number;
  targetDate: string | null;
  isCompleted: boolean;
}

@Component({
  selector: 'app-savings-goals',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, DatePipe],
  template: `
    <main class="min-h-screen bg-[#FAFAFA] p-5 md:p-8">
      <div class="mx-auto max-w-7xl">
        <header class="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wider text-blue-600">FINANCIAL PLANNING</p>
            <h1 class="mt-2 font-heading text-2xl font-bold text-slate-900 md:text-3xl">Savings Goals</h1>
            <p class="mt-1 text-sm text-slate-500">Plan and track your savings.</p>
          </div>

          <button (click)="openCreate()"
            class="rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800">
            + Create goal
          </button>
        </header>

        @if (success) {
          <div class="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            {{ success }}
          </div>
        }

        @if (pageError) {
          <div class="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {{ pageError }}
          </div>
        }

        @if (loading) {
          <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            @for (item of [1,2,3]; track item) {
              <div class="animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
                <div class="h-5 w-1/2 rounded bg-slate-100"></div>
                <div class="mt-8 h-7 w-1/3 rounded bg-slate-100"></div>
                <div class="mt-5 h-2 rounded bg-slate-100"></div>
                <div class="mt-8 h-16 rounded-xl bg-slate-100"></div>
              </div>
            }
          </div>
        } @else if (!goals.length) {
          <div class="rounded-2xl border border-slate-200 bg-white p-12 text-center">
            <h2 class="font-heading text-lg font-bold text-slate-900">No savings goals yet</h2>
            <p class="mt-2 text-sm text-slate-500">Create your first goal to start tracking your progress.</p>
            <button (click)="openCreate()"
              class="mt-5 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">
              Create your first goal
            </button>
          </div>
        } @else {
          <section class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            @for (goal of goals; track goal.id) {
              <article class="rounded-2xl border border-slate-200 bg-white p-5">
                <div class="flex items-start justify-between gap-3">
                  <div class="min-w-0">
                    <h2 class="truncate font-heading text-lg font-bold text-slate-900">{{ goal.name }}</h2>
                    <p class="mt-1 text-xs text-slate-500">
                      {{ goal.targetDate ? ('Target: ' + (goal.targetDate | date:'mediumDate')) : 'No target date' }}
                    </p>
                  </div>
                  <span class="shrink-0 rounded-full px-3 py-1 text-xs font-semibold"
                    [class.bg-emerald-50]="goal.isCompleted"
                    [class.text-emerald-700]="goal.isCompleted"
                    [class.bg-blue-50]="!goal.isCompleted"
                    [class.text-blue-700]="!goal.isCompleted">
                    {{ goal.isCompleted ? 'Completed' : 'In progress' }}
                  </span>
                </div>

                <div class="mt-7">
                  <div class="flex items-end justify-between gap-2">
                    <p class="text-2xl font-bold text-slate-900">
                      {{ goal.currentAmount | currency:'PKR':'symbol':'1.0-0' }}
                    </p>
                    <p class="text-sm font-semibold text-blue-600">{{ goal.progressPercentage }}%</p>
                  </div>

                  <div class="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div class="h-full rounded-full bg-blue-600 transition-all"
                      [style.width.%]="Math.min(100, goal.progressPercentage)"></div>
                  </div>

                  <div class="mt-3 flex justify-between text-xs text-slate-500">
                    <span>Saved</span>
                    <span>Target: {{ goal.targetAmount | currency:'PKR':'symbol':'1.0-0' }}</span>
                  </div>
                </div>

                <div class="mt-5 rounded-xl bg-slate-50 p-4">
                  <p class="text-xs text-slate-500">Remaining amount</p>
                  <p class="mt-1 text-sm font-bold text-slate-900">
                    {{ goal.remainingAmount | currency:'PKR':'symbol':'1.0-0' }}
                  </p>
                </div>

                <div class="mt-5 flex gap-2">
                  <button (click)="editGoal(goal)"
                    class="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50">
                    Edit
                  </button>
                  <button (click)="deleteGoal(goal.id)"
                    class="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50">
                    Delete
                  </button>
                </div>
              </article>
            }
          </section>
        }
      </div>
    </main>

    @if (drawerOpen) {
      <div class="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
        (click)="closeDrawer()"></div>

      <aside class="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white shadow-2xl">
        <header class="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-5">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-blue-600">
              {{ editingId ? 'UPDATE RECORD' : 'NEW RECORD' }}
            </p>
            <h2 class="mt-1 font-heading text-xl font-bold text-slate-900">
              {{ editingId ? 'Edit savings goal' : 'Create savings goal' }}
            </h2>
            <p class="mt-1 text-xs text-slate-500">Set your savings target and track progress.</p>
          </div>

          <button (click)="closeDrawer()" aria-label="Close drawer"
            class="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100">
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="m18 6-12 12M6 6l12 12"/>
            </svg>
          </button>
        </header>

        <div class="custom-scrollbar min-h-0 flex-1 overflow-y-auto px-5 py-6">
          @if (drawerError) {
            <div class="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {{ drawerError }}
            </div>
          }

          <form id="savingsGoalForm" (ngSubmit)="saveGoal()" class="space-y-5">
            <div>
              <label class="mb-2 block text-xs font-semibold text-slate-700">Goal name</label>
              <input name="name" [(ngModel)]="form.name" required maxlength="100"
                placeholder="e.g. New laptop"
                class="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
            </div>

            <div>
              <label class="mb-2 block text-xs font-semibold text-slate-700">Target amount (PKR)</label>
              <div class="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-blue-500">
                <span class="text-xs font-semibold text-slate-400">PKR</span>
                <input name="targetAmount" type="number" min="0.01" step="0.01"
                  [(ngModel)]="form.targetAmount" required
                  class="w-full border-0 bg-transparent px-3 py-3 text-sm outline-none"
                  placeholder="0.00">
              </div>
            </div>

            <div>
              <label class="mb-2 block text-xs font-semibold text-slate-700">Current saved amount (PKR)</label>
              <div class="flex items-center rounded-xl border border-slate-200 px-4 focus-within:border-blue-500">
                <span class="text-xs font-semibold text-slate-400">PKR</span>
                <input name="currentAmount" type="number" min="0" step="0.01"
                  [(ngModel)]="form.currentAmount" required
                  class="w-full border-0 bg-transparent px-3 py-3 text-sm outline-none"
                  placeholder="0.00">
              </div>
            </div>

            <div>
              <label class="mb-2 block text-xs font-semibold text-slate-700">Target date</label>
              <input name="targetDate" type="date" [(ngModel)]="form.targetDate"
                class="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
            </div>
          </form>
        </div>

        <footer class="flex shrink-0 gap-3 border-t border-slate-100 bg-white px-5 py-4">
          <button type="button" (click)="closeDrawer()"
            class="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
            Cancel
          </button>
          <button type="submit" form="savingsGoalForm" [disabled]="saving"
            class="flex-1 rounded-xl bg-black px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-800 disabled:opacity-50">
            {{ saving ? 'Saving...' : editingId ? 'Update goal' : 'Save goal' }}
          </button>
        </footer>
      </aside>
    }
  `
})
export class SavingsGoalsComponent implements OnInit {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private api = environment.apiUrl;

  Math = Math;
  goals: SavingsGoal[] = [];
  loading = true;
  saving = false;
  drawerOpen = false;
  editingId: string | null = null;
  pageError = '';
  drawerError = '';
  success = '';

  form = this.emptyForm();

  private emptyForm() {
    return {
      name: '',
      targetAmount: 0,
      currentAmount: 0,
      targetDate: ''
    };
  }

  ngOnInit(): void {
    this.loadGoals();
  }

  loadGoals(): void {
    this.loading = true;
    this.pageError = '';

    this.http.get<SavingsGoal[]>(`${this.api}/savingsgoals`).subscribe({
      next: result => {
        this.goals = result;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.pageError = 'Unable to load savings goals.';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  openCreate(): void {
    this.editingId = null;
    this.form = this.emptyForm();
    this.drawerError = '';
    this.drawerOpen = true;
  }

  editGoal(goal: SavingsGoal): void {
    this.editingId = goal.id;
    this.form = {
      name: goal.name,
      targetAmount: goal.targetAmount,
      currentAmount: goal.currentAmount,
      targetDate: goal.targetDate?.slice(0, 10) || ''
    };
    this.drawerError = '';
    this.drawerOpen = true;
  }

  closeDrawer(): void {
    if (this.saving) return;
    this.drawerOpen = false;
  }

  saveGoal(): void {
    this.drawerError = '';

    if (!this.form.name.trim() || this.form.targetAmount <= 0 ||
        this.form.currentAmount < 0 ||
        this.form.currentAmount > this.form.targetAmount) {
      this.drawerError = 'Enter a valid name and amounts. Current savings cannot exceed the target.';
      return;
    }

    const payload = {
      name: this.form.name.trim(),
      targetAmount: Number(this.form.targetAmount),
      currentAmount: Number(this.form.currentAmount),
      targetDate: this.form.targetDate || null
    };

    this.saving = true;

    const wasEditing = !!this.editingId;
    const request = this.editingId
      ? this.http.put(`${this.api}/savingsgoals/${this.editingId}`, payload)
      : this.http.post(`${this.api}/savingsgoals`, payload);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.drawerOpen = false;
        this.success = wasEditing
          ? 'Savings goal updated successfully.'
          : 'Savings goal created successfully.';
        this.cdr.detectChanges();
        this.loadGoals();
      },
      error: err => {
        this.saving = false;
        this.drawerError = err.error?.message || err.error?.title || 'Unable to save savings goal.';
        this.cdr.detectChanges();
      }
    });
  }

  deleteGoal(id: string): void {
    if (!confirm('Are you sure you want to delete this savings goal?')) return;

    this.http.delete(`${this.api}/savingsgoals/${id}`).subscribe({
      next: () => {
        this.success = 'Savings goal deleted successfully.';
        this.cdr.detectChanges();
        this.loadGoals();
      },
      error: () => {
        this.pageError = 'Unable to delete savings goal.';
        this.cdr.detectChanges();
      }
    });
  }
}
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="min-h-screen bg-white text-neutral-900">
      <header class="border-b border-neutral-100">
        <nav class="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <a routerLink="/" class="font-heading text-2xl font-extrabold tracking-tight">
            Smart<span class="text-blue-600">Finance</span>
          </a>
          <div class="flex items-center gap-3">
            <a routerLink="/login" class="px-4 py-2 text-sm font-semibold hover:text-blue-600">
              Login
            </a>
            <a routerLink="/register"
              class="rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">
              Get Started
            </a>
          </div>
        </nav>
      </header>

      <main>
        <section class="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span class="inline-flex rounded-full bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700">
              PERSONAL FINANCE, SIMPLIFIED
            </span>
            <h1 class="mt-7 font-heading text-5xl font-extrabold leading-tight tracking-tight md:text-6xl">
              Take control of your money.
              <span class="text-blue-600">Build better habits.</span>
            </h1>
            <p class="mt-6 max-w-xl text-lg leading-8 text-neutral-500">
              Track your income and expenses, manage monthly budgets, monitor savings goals,
              and understand your financial habits — all in one place.
            </p>
            <div class="mt-9 flex flex-wrap gap-4">
              <a routerLink="/register"
                class="rounded-xl bg-blue-600 px-7 py-4 text-sm font-bold text-white hover:bg-blue-700">
                Create Free Account
              </a>
              <a routerLink="/login"
                class="rounded-xl border border-neutral-200 px-7 py-4 text-sm font-bold hover:bg-neutral-50">
                Sign In
              </a>
            </div>
            <p class="mt-5 text-xs text-neutral-400">
              A smarter way to understand where your money goes.
            </p>
          </div>

          <div class="rounded-3xl border border-neutral-200 bg-[#FAFAFA] p-5 shadow-sm md:p-8">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm text-neutral-500">Financial overview</p>
                <h2 class="mt-1 text-xl font-bold">Your money at a glance</h2>
              </div>
              <span class="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">Preview</span>
            </div>

            <div class="mt-7 rounded-2xl bg-neutral-900 p-6 text-white">
              <p class="text-sm text-neutral-400">Available balance</p>
              <p class="mt-2 text-3xl font-bold">PKR 245,800</p>
              <div class="mt-5 flex items-center gap-2 text-sm text-emerald-400">
                <span>+12.5%</span>
                <span class="text-neutral-400">financial progress</span>
              </div>
            </div>

            <div class="mt-4 grid grid-cols-2 gap-4">
              <div class="rounded-2xl border border-neutral-200 bg-white p-5">
                <p class="text-sm text-neutral-500">Income</p>
                <p class="mt-3 text-xl font-bold text-emerald-600">PKR 85,000</p>
                <p class="mt-2 text-xs text-neutral-400">This month</p>
              </div>
              <div class="rounded-2xl border border-neutral-200 bg-white p-5">
                <p class="text-sm text-neutral-500">Expenses</p>
                <p class="mt-3 text-xl font-bold text-red-600">PKR 32,500</p>
                <p class="mt-2 text-xs text-neutral-400">This month</p>
              </div>
            </div>

            <div class="mt-4 rounded-2xl border border-neutral-200 bg-white p-5">
              <div class="flex justify-between text-sm">
                <span class="font-semibold">Monthly savings goal</span>
                <span class="font-semibold text-blue-600">72%</span>
              </div>
              <div class="mt-4 h-2 overflow-hidden rounded-full bg-neutral-100">
                <div class="h-full w-[72%] rounded-full bg-blue-600"></div>
              </div>
              <p class="mt-3 text-xs text-neutral-400">Keep moving toward your financial goals.</p>
            </div>
            <p class="mt-4 text-center text-xs text-neutral-400">
              Illustrative dashboard preview — not live account data.
            </p>
          </div>
        </section>

        <section class="border-y border-neutral-100 bg-[#FAFAFA] px-6 py-20">
          <div class="mx-auto max-w-7xl">
            <div class="mx-auto max-w-2xl text-center">
              <p class="text-sm font-semibold text-blue-600">EVERYTHING IN ONE PLACE</p>
              <h2 class="mt-3 font-heading text-3xl font-bold md:text-4xl">
                Tools for better financial decisions
              </h2>
              <p class="mt-4 text-neutral-500">
                Simple tools to help you stay organized and make your money work smarter.
              </p>
            </div>

            <div class="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              @for (feature of features; track feature.title) {
                <article class="rounded-2xl border border-neutral-200 bg-white p-7">
                  <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-lg font-bold text-blue-700">
                    {{ feature.number }}
                  </div>
                  <h3 class="mt-5 text-lg font-bold">{{ feature.title }}</h3>
                  <p class="mt-2 text-sm leading-6 text-neutral-500">{{ feature.description }}</p>
                </article>
              }
            </div>
          </div>
        </section>

        <section class="px-6 py-20">
          <div class="mx-auto max-w-4xl rounded-3xl bg-neutral-900 px-7 py-14 text-center text-white md:px-16">
            <h2 class="font-heading text-3xl font-bold md:text-4xl">
              Your financial journey starts here.
            </h2>
            <p class="mx-auto mt-4 max-w-xl text-neutral-400">
              Start tracking your finances, setting goals, and building healthier money habits.
            </p>
            <a routerLink="/register"
              class="mt-8 inline-flex rounded-xl bg-blue-600 px-7 py-4 text-sm font-bold text-white hover:bg-blue-700">
              Get Started Today
            </a>
          </div>
        </section>
      </main>

      <footer class="border-t border-neutral-100 px-6 py-7">
        <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-sm text-neutral-500">
          <span class="font-heading font-bold text-neutral-900">SmartFinance</span>
          <span>Personal finance management, made simple.</span>
        </div>
      </footer>
    </div>
  `
})
export class LandingComponent {
  features = [
    { number: '01', title: 'Expense Tracking', description: 'Record income and expenses, organize transactions, and understand your spending.' },
    { number: '02', title: 'Monthly Budgets', description: 'Set category-based budgets and monitor how much of your budget remains.' },
    { number: '03', title: 'Savings Goals', description: 'Create savings targets, update your progress, and keep track of your milestones.' },
    { number: '04', title: 'Financial Dashboard', description: 'See your balance, income, expenses, savings rate, and recent activity.' },
    { number: '05', title: 'Reports & Analytics', description: 'Explore financial trends and expense breakdowns over selected date ranges.' },
    { number: '06', title: 'Account Management', description: 'Secure authentication and account management for platform users.' }
  ];
}

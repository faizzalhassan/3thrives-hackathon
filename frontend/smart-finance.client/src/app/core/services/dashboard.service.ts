import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface DashboardData {
  month: number;
  year: number;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  savingsRate: number;
  monthlyTrends: {
    month: string;
    income: number;
    expenses: number;
  }[];
  expenseBreakdown: {
    categoryName: string;
    amount: number;
  }[];
  recentTransactions: {
    id: string;
    description: string;
    categoryName: string;
    type: string;
    amount: number;
    date: string;
  }[];
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/dashboard`;

  getDashboard(month?: number, year?: number): Observable<DashboardData> {
    let params = new HttpParams();

    if (month) params = params.set('month', month);
    if (year) params = params.set('year', year);

    return this.http.get<DashboardData>(this.apiUrl, { params });
  }
}

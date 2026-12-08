namespace SmartFinance.Core.DTOs.Dashboard;

public sealed record MonthlyTrendResponse(
    string Month,
    int Year,
    int MonthNumber,
    decimal Income,
    decimal Expenses
);

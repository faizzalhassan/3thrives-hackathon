namespace SmartFinance.Core.DTOs.Dashboard;

public sealed record DashboardResponse(
    int Month,
    int Year,
    decimal TotalIncome,
    decimal TotalExpenses,
    decimal Balance,
    decimal SavingsRate,
    IReadOnlyList<MonthlyTrendResponse> MonthlyTrends,
    IReadOnlyList<ExpenseBreakdownResponse> ExpenseBreakdown,
    IReadOnlyList<RecentTransactionResponse> RecentTransactions
);

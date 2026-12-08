namespace SmartFinance.Api.DTOs.Dashboard;

public sealed record DashboardResponse(
    DashboardSummaryResponse Summary,
    IReadOnlyList<CategorySpendingResponse> CategorySpending,
    IReadOnlyList<MonthlyTrendResponse> MonthlyTrend,
    IReadOnlyList<RecentTransactionResponse> RecentTransactions
);

public sealed record DashboardSummaryResponse(
    decimal TotalIncome,
    decimal TotalExpenses,
    decimal Balance,
    decimal SavingsRate,
    decimal PreviousMonthIncome,
    decimal PreviousMonthExpenses,
    decimal IncomeChangePercentage,
    decimal ExpenseChangePercentage
);

public sealed record CategorySpendingResponse(
    Guid CategoryId,
    string CategoryName,
    decimal Amount,
    decimal Percentage
);

public sealed record MonthlyTrendResponse(
    int Month,
    int Year,
    string Label,
    decimal Income,
    decimal Expenses
);

public sealed record RecentTransactionResponse(
    Guid Id,
    string CategoryName,
    string Type,
    decimal Amount,
    string Description,
    DateTime TransactionDate
);

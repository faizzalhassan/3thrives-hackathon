namespace SmartFinance.Core.DTOs.Reports;

public sealed record ReportResponse(
    DateTime StartDate,
    DateTime EndDate,
    decimal TotalIncome,
    decimal TotalExpenses,
    decimal Balance,
    int TransactionCount,
    IReadOnlyList<ReportCategoryResponse> CategoryBreakdown
);

public sealed record ReportCategoryResponse(
    string Category,
    decimal Amount,
    int TransactionCount
);

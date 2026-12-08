namespace SmartFinance.Core.DTOs.Dashboard;

public sealed record ExpenseBreakdownResponse(
    string Category,
    decimal Amount,
    decimal Percentage
);

namespace SmartFinance.Api.DTOs.Budgets;

public sealed record BudgetResponse(
    Guid Id,
    Guid? CategoryId,
    string CategoryName,
    decimal Amount,
    decimal Spent,
    decimal Remaining,
    int Month,
    int Year
);

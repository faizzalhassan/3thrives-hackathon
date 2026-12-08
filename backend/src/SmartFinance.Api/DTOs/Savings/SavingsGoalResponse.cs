namespace SmartFinance.Api.DTOs.Savings;

public sealed record SavingsGoalResponse(
    Guid Id,
    string Name,
    decimal TargetAmount,
    decimal CurrentAmount,
    decimal RemainingAmount,
    decimal ProgressPercentage,
    DateTime? TargetDate,
    bool IsCompleted
);

using System.ComponentModel.DataAnnotations;

namespace SmartFinance.Api.DTOs.Budgets;

public sealed class BudgetRequest
{
    public Guid? CategoryId { get; init; }

    [Range(typeof(decimal), "0.01", "9999999999999999")]
    public decimal Amount { get; init; }

    [Range(1, 12)]
    public int Month { get; init; }

    [Range(2000, 2100)]
    public int Year { get; init; }
}

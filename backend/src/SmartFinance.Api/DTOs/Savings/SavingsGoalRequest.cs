using System.ComponentModel.DataAnnotations;

namespace SmartFinance.Api.DTOs.Savings;

public sealed class SavingsGoalRequest
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string Name { get; init; } = string.Empty;

    [Range(typeof(decimal), "0.01", "9999999999999999")]
    public decimal TargetAmount { get; init; }

    [Range(typeof(decimal), "0", "9999999999999999")]
    public decimal CurrentAmount { get; init; }

    public DateTime? TargetDate { get; init; }
}

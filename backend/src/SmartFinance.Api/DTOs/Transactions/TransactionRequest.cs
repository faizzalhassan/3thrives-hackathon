using System.ComponentModel.DataAnnotations;

namespace SmartFinance.Api.DTOs.Transactions;

public sealed class TransactionRequest
{
    [Required]
    public Guid CategoryId { get; init; }

    [Range(typeof(decimal), "0.01", "9999999999999999")]
    public decimal Amount { get; init; }

    [Required]
    [StringLength(500)]
    public string Description { get; init; } = string.Empty;

    public DateTime TransactionDate { get; init; }
}

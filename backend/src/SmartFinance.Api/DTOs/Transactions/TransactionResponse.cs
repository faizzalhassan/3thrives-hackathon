using SmartFinance.Core.Enums;

namespace SmartFinance.Api.DTOs.Transactions;

public sealed record TransactionResponse(
    Guid Id,
    Guid CategoryId,
    string CategoryName,
    TransactionType Type,
    decimal Amount,
    string Description,
    DateTime TransactionDate,
    DateTime CreatedAtUtc
);

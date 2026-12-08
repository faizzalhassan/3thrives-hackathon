using SmartFinance.Core.Enums;

namespace SmartFinance.Api.DTOs.Categories;

public sealed record CategoryResponse(
    Guid Id,
    string Name,
    TransactionType Type,
    bool IsDefault
);

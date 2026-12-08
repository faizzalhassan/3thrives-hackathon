using SmartFinance.Core.Enums;

namespace SmartFinance.Core.DTOs.Dashboard;

public sealed record RecentTransactionResponse(
    Guid Id,
    string CategoryName,
    TransactionType Type,
    decimal Amount,
    string Description,
    DateTime TransactionDate
);

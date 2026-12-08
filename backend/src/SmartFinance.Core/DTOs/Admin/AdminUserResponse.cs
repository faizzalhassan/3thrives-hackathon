using SmartFinance.Core.Enums;

namespace SmartFinance.Core.DTOs.Admin;

public sealed record AdminUserResponse(
    Guid Id,
    string FullName,
    string Email,
    UserRole Role,
    bool IsActive,
    DateTime CreatedAtUtc,
    int TransactionCount
);

using SmartFinance.Core.Enums;

namespace SmartFinance.Api.DTOs.Auth;

public sealed record UserResponse(
    Guid Id,
    string FullName,
    string Email,
    UserRole Role
);

using SmartFinance.Core.Entities;

namespace SmartFinance.Core.Interfaces;

public interface IJwtTokenService
{
    (string Token, DateTime ExpiresAtUtc) GenerateToken(ApplicationUser user);
}

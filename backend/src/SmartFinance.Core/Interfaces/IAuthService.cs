using SmartFinance.Core.Entities;

namespace SmartFinance.Core.Interfaces;

public interface IAuthService
{
    Task<ApplicationUser> RegisterAsync(
        string fullName,
        string email,
        string password,
        CancellationToken cancellationToken = default);

    Task<ApplicationUser?> LoginAsync(
        string email,
        string password,
        CancellationToken cancellationToken = default);
}

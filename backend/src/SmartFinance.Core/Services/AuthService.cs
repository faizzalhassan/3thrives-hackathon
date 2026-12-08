using Microsoft.EntityFrameworkCore;
using SmartFinance.Core.Entities;
using SmartFinance.Core.Interfaces;
using SmartFinance.Core.Persistence;
using SmartFinance.Core.Security;

namespace SmartFinance.Core.Services;

public sealed class AuthService : IAuthService
{
    private readonly FinanceDbContext _context;
    private readonly PasswordHasherService _passwordHasher;

    public AuthService(
        FinanceDbContext context,
        PasswordHasherService passwordHasher)
    {
        _context = context;
        _passwordHasher = passwordHasher;
    }

    public async Task<ApplicationUser> RegisterAsync(
        string fullName,
        string email,
        string password,
        CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(fullName);
        ArgumentException.ThrowIfNullOrWhiteSpace(email);
        ArgumentException.ThrowIfNullOrWhiteSpace(password);

        string normalizedEmail = email.Trim().ToUpperInvariant();

        bool emailExists = await _context.Users
            .AnyAsync(
                user => user.NormalizedEmail == normalizedEmail,
                cancellationToken);

        if (emailExists)
        {
            throw new DuplicateEmailException(
                "An account with this email address already exists.");
        }

        var user = new ApplicationUser
        {
            FullName = fullName.Trim(),
            Email = email.Trim(),
            NormalizedEmail = normalizedEmail,
            PasswordHash = _passwordHasher.HashPassword(password)
        };

        _context.Users.Add(user);

        await _context.SaveChangesAsync(cancellationToken);

        return user;
    }

    public async Task<ApplicationUser?> LoginAsync(
        string email,
        string password,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(password))
        {
            return null;
        }

        string normalizedEmail = email.Trim().ToUpperInvariant();

        var user = await _context.Users
            .SingleOrDefaultAsync(
                item => item.NormalizedEmail == normalizedEmail,
                cancellationToken);

        if (user is null ||
            !user.IsActive ||
            !_passwordHasher.VerifyPassword(password, user.PasswordHash))
        {
            return null;
        }

        return user;
    }
}

using Microsoft.EntityFrameworkCore;
using SmartFinance.Core.Entities;
using SmartFinance.Core.Enums;
using SmartFinance.Core.Persistence;
using SmartFinance.Core.Security;

namespace SmartFinance.Api.Seeders;

public static class AdminSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        await using var scope = services.CreateAsyncScope();

        var context = scope.ServiceProvider
            .GetRequiredService<FinanceDbContext>();

        var hasher = scope.ServiceProvider
            .GetRequiredService<PasswordHasherService>();

        await context.Database.MigrateAsync();

        const string email = "admin@smartfinance.local";
        const string password = "admin12345";

        var normalizedEmail = email.ToUpperInvariant();

        var existingAdmin = await context.Users
            .AnyAsync(u => u.NormalizedEmail == normalizedEmail);

        if (existingAdmin)
            return;

        var admin = new ApplicationUser
        {
            Id = Guid.NewGuid(),
            FullName = "SmartFinance Administrator",
            Email = email,
            NormalizedEmail = normalizedEmail,
            PasswordHash = hasher.HashPassword(password),
            Role = UserRole.Admin,
            IsActive = true,
            CreatedAtUtc = DateTime.UtcNow
        };

        context.Users.Add(admin);
        await context.SaveChangesAsync();
    }
}

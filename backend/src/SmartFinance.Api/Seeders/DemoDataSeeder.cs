using Microsoft.EntityFrameworkCore;
using SmartFinance.Core.Entities;
using SmartFinance.Core.Enums;
using SmartFinance.Core.Persistence;
using SmartFinance.Core.Security;

namespace SmartFinance.Api.Seeders;

public static class DemoDataSeeder
{
    public static async Task SeedAsync(IServiceProvider services)
    {
        await using var scope = services.CreateAsyncScope();

        var context = scope.ServiceProvider.GetRequiredService<FinanceDbContext>();
        var hasher = scope.ServiceProvider.GetRequiredService<PasswordHasherService>();

        var categories = await context.Categories
            .Where(c => c.IsDefault)
            .ToDictionaryAsync(c => c.Name, c => c.Id);

        var demoUsers = new[]
{
    new { Name = "Faizal Hassan", Email = "faizal@smartfinance.local" },
    new { Name = "Marvi Qamar", Email = "marvi@smartfinance.local" },
    new { Name = "Almeeza", Email = "almeeza@smartfinance.local" }
};

        foreach (var demo in demoUsers)
        {
            var normalizedEmail = demo.Email.ToUpperInvariant();

            var user = await context.Users.FirstOrDefaultAsync(
                u => u.NormalizedEmail == normalizedEmail);

            if (user != null)
                continue;

            user = new ApplicationUser
            {
                Id = Guid.NewGuid(),
                FullName = demo.Name,
                Email = demo.Email,
                NormalizedEmail = normalizedEmail,
                PasswordHash = hasher.HashPassword("demo12345"),
                Role = UserRole.User,
                IsActive = true,
                CreatedAtUtc = DateTime.UtcNow
            };

            context.Users.Add(user);
            await context.SaveChangesAsync();

            AddTransactions(context, user.Id, categories);
            AddBudgets(context, user.Id, categories);
            AddSavingsGoals(context, user.Id);

            await context.SaveChangesAsync();
        }
    }

    private static void AddTransactions(
        FinanceDbContext context,
        Guid userId,
        Dictionary<string, Guid> categories)
    {
        var today = DateTime.UtcNow.Date;

        for (var offset = 5; offset >= 0; offset--)
        {
            var month = today.AddMonths(-offset);
            var firstDay = new DateTime(month.Year, month.Month, 1);

            context.Transactions.AddRange(
                Transaction(userId, categories["Salary"], 85000,
                    "Monthly salary", firstDay.AddDays(1), today),

                Transaction(userId, categories["Freelance"], 18000 + offset * 1500,
                    "Freelance project", firstDay.AddDays(8), today),

                Transaction(userId, categories["Food"], 9500 + offset * 300,
                    "Groceries and meals", firstDay.AddDays(4), today),

                Transaction(userId, categories["Transport"], 4500,
                    "Transport expenses", firstDay.AddDays(10), today),

                Transaction(userId, categories["Shopping"], 7000 + offset * 200,
                    "Personal shopping", firstDay.AddDays(15), today),

                Transaction(userId, categories["Bills"], 8500,
                    "Monthly utility bills", firstDay.AddDays(20), today),

                Transaction(userId, categories["Entertainment"], 3000,
                    "Entertainment", firstDay.AddDays(24), today)
            );
        }
    }

    private static FinanceTransaction Transaction(
        Guid userId,
        Guid categoryId,
        decimal amount,
        string description,
        DateTime date,
        DateTime today)
    {
        return new FinanceTransaction
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            CategoryId = categoryId,
            Amount = amount,
            Description = description,
            TransactionDate = date > today ? today : date,
            CreatedAtUtc = DateTime.UtcNow
        };
    }

    private static void AddBudgets(
        FinanceDbContext context,
        Guid userId,
        Dictionary<string, Guid> categories)
    {
        var now = DateTime.UtcNow;

        context.Budgets.AddRange(
            new Budget
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                CategoryId = categories["Food"],
                Amount = 15000,
                Month = now.Month,
                Year = now.Year
            },
            new Budget
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                CategoryId = categories["Shopping"],
                Amount = 10000,
                Month = now.Month,
                Year = now.Year
            },
            new Budget
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                CategoryId = null,
                Amount = 60000,
                Month = now.Month,
                Year = now.Year
            }
        );
    }

    private static void AddSavingsGoals(
        FinanceDbContext context,
        Guid userId)
    {
        context.SavingsGoals.AddRange(
            new SavingsGoal
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                Name = "Emergency Fund",
                TargetAmount = 200000,
                CurrentAmount = 85000,
                TargetDate = DateTime.UtcNow.Date.AddMonths(6),
                IsCompleted = false
            },
            new SavingsGoal
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                Name = "New Laptop",
                TargetAmount = 180000,
                CurrentAmount = 65000,
                TargetDate = DateTime.UtcNow.Date.AddMonths(4),
                IsCompleted = false
            }
        );
    }
}


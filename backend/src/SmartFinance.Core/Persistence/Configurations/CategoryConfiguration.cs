using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartFinance.Core.Entities;
using SmartFinance.Core.Enums;

namespace SmartFinance.Core.Persistence.Configurations;

public sealed class CategoryConfiguration : IEntityTypeConfiguration<Category>
{
    private static readonly DateTime SeedDate =
        new DateTime(2026, 1, 1, 0, 0, 0, DateTimeKind.Utc);

    public void Configure(EntityTypeBuilder<Category> builder)
    {
        builder.ToTable("Categories");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Name)
            .HasMaxLength(60)
            .IsRequired();

        builder.Property(x => x.Type)
            .HasConversion<string>()
            .HasMaxLength(20)
            .IsRequired();

        builder.HasIndex(x => new { x.UserId, x.Name, x.Type })
            .IsUnique()
            .HasFilter("[UserId] IS NOT NULL");

        builder.HasOne(x => x.User)
            .WithMany()
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasData(
            new Category { Id = Guid.Parse("10000000-0000-0000-0000-000000000001"), Name = "Food", Type = TransactionType.Expense, IsDefault = true, CreatedAtUtc = SeedDate },
            new Category { Id = Guid.Parse("10000000-0000-0000-0000-000000000002"), Name = "Shopping", Type = TransactionType.Expense, IsDefault = true, CreatedAtUtc = SeedDate },
            new Category { Id = Guid.Parse("10000000-0000-0000-0000-000000000003"), Name = "Transport", Type = TransactionType.Expense, IsDefault = true, CreatedAtUtc = SeedDate },
            new Category { Id = Guid.Parse("10000000-0000-0000-0000-000000000004"), Name = "Bills", Type = TransactionType.Expense, IsDefault = true, CreatedAtUtc = SeedDate },
            new Category { Id = Guid.Parse("10000000-0000-0000-0000-000000000005"), Name = "Healthcare", Type = TransactionType.Expense, IsDefault = true, CreatedAtUtc = SeedDate },
            new Category { Id = Guid.Parse("10000000-0000-0000-0000-000000000006"), Name = "Entertainment", Type = TransactionType.Expense, IsDefault = true, CreatedAtUtc = SeedDate },
            new Category { Id = Guid.Parse("10000000-0000-0000-0000-000000000007"), Name = "Salary", Type = TransactionType.Income, IsDefault = true, CreatedAtUtc = SeedDate },
            new Category { Id = Guid.Parse("10000000-0000-0000-0000-000000000008"), Name = "Freelance", Type = TransactionType.Income, IsDefault = true, CreatedAtUtc = SeedDate },
            new Category { Id = Guid.Parse("10000000-0000-0000-0000-000000000009"), Name = "Investment", Type = TransactionType.Income, IsDefault = true, CreatedAtUtc = SeedDate }
        );
    }
}

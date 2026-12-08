using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartFinance.Core.Entities;

namespace SmartFinance.Core.Persistence.Configurations;

public sealed class BudgetConfiguration : IEntityTypeConfiguration<Budget>
{
    public void Configure(EntityTypeBuilder<Budget> builder)
    {
        builder.ToTable("Budgets", table =>
        {
            table.HasCheckConstraint("CK_Budgets_Amount", "[Amount] > 0");
            table.HasCheckConstraint("CK_Budgets_Month", "[Month] BETWEEN 1 AND 12");
            table.HasCheckConstraint("CK_Budgets_Year", "[Year] BETWEEN 2000 AND 2100");
        });

        builder.HasKey(x => x.Id);
        builder.Property(x => x.Amount).HasPrecision(18, 2).IsRequired();

        builder.HasIndex(x => new { x.UserId, x.CategoryId, x.Month, x.Year })
            .IsUnique();

        builder.HasOne(x => x.User)
            .WithMany()
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(x => x.Category)
            .WithMany()
            .HasForeignKey(x => x.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}

using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SmartFinance.Core.Entities;

namespace SmartFinance.Core.Persistence.Configurations;

public sealed class SavingsGoalConfiguration : IEntityTypeConfiguration<SavingsGoal>
{
    public void Configure(EntityTypeBuilder<SavingsGoal> builder)
    {
        builder.ToTable("SavingsGoals", table =>
        {
            table.HasCheckConstraint("CK_SavingsGoals_Target", "[TargetAmount] > 0");
            table.HasCheckConstraint("CK_SavingsGoals_Current", "[CurrentAmount] >= 0 AND [CurrentAmount] <= [TargetAmount]");
        });

        builder.HasKey(x => x.Id);

        builder.Property(x => x.Name).HasMaxLength(100).IsRequired();
        builder.Property(x => x.TargetAmount).HasPrecision(18, 2).IsRequired();
        builder.Property(x => x.CurrentAmount).HasPrecision(18, 2).IsRequired();

        builder.HasIndex(x => x.UserId);

        builder.HasOne(x => x.User)
            .WithMany()
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}

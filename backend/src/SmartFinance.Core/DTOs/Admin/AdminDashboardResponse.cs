namespace SmartFinance.Core.DTOs.Admin;

public sealed record AdminDashboardResponse(
    int TotalUsers,
    int ActiveUsers,
    int InactiveUsers,
    int TotalTransactions,
    decimal TotalTransactionVolume
);

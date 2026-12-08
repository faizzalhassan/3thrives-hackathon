using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartFinance.Core.DTOs.Dashboard;
using SmartFinance.Core.Enums;
using SmartFinance.Core.Persistence;

namespace SmartFinance.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public sealed class DashboardController : ControllerBase
{
    private readonly FinanceDbContext _context;

    public DashboardController(FinanceDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<DashboardResponse>> GetDashboard(
        [FromQuery] int? month,
        [FromQuery] int? year,
        CancellationToken cancellationToken)
    {
        var userIdValue = User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!Guid.TryParse(userIdValue, out var userId))
            return Unauthorized();

        var now = DateTime.UtcNow;
        var selectedMonth = month ?? now.Month;
        var selectedYear = year ?? now.Year;

        if (selectedMonth is < 1 or > 12 || selectedYear is < 2000 or > 2100)
            return BadRequest("A valid month and year are required.");

        var selectedStart = new DateTime(
            selectedYear, selectedMonth, 1, 0, 0, 0, DateTimeKind.Utc);

        var selectedEnd = selectedStart.AddMonths(1);
        var trendStart = selectedStart.AddMonths(-5);

        var trendTransactions = await _context.Transactions
            .AsNoTracking()
            .Where(t =>
                t.UserId == userId &&
                t.TransactionDate >= trendStart &&
                t.TransactionDate < selectedEnd)
            .Select(t => new
            {
                t.Amount,
                t.TransactionDate,
                CategoryName = t.Category.Name,
                CategoryType = t.Category.Type
            })
            .ToListAsync(cancellationToken);

        var selectedTransactions = trendTransactions
            .Where(t => t.TransactionDate >= selectedStart &&
                        t.TransactionDate < selectedEnd)
            .ToList();

        var totalIncome = selectedTransactions
            .Where(t => t.CategoryType == TransactionType.Income)
            .Sum(t => t.Amount);

        var totalExpenses = selectedTransactions
            .Where(t => t.CategoryType == TransactionType.Expense)
            .Sum(t => t.Amount);

        var balance = totalIncome - totalExpenses;

        var savingsRate = totalIncome > 0
            ? Math.Round((balance / totalIncome) * 100, 2)
            : 0;

        var monthlyTrends = Enumerable.Range(0, 6)
            .Select(offset =>
            {
                var date = trendStart.AddMonths(offset);
                var monthTransactions = trendTransactions
                    .Where(t => t.TransactionDate.Year == date.Year &&
                                t.TransactionDate.Month == date.Month);

                return new MonthlyTrendResponse(
                    date.ToString("MMM"),
                    date.Year,
                    date.Month,
                    monthTransactions
                        .Where(t => t.CategoryType == TransactionType.Income)
                        .Sum(t => t.Amount),
                    monthTransactions
                        .Where(t => t.CategoryType == TransactionType.Expense)
                        .Sum(t => t.Amount)
                );
            })
            .ToList();

        var expenseGroups = selectedTransactions
            .Where(t => t.CategoryType == TransactionType.Expense)
            .GroupBy(t => t.CategoryName)
            .Select(group => new
            {
                Category = group.Key,
                Amount = group.Sum(t => t.Amount)
            })
            .OrderByDescending(group => group.Amount)
            .ToList();

        var expenseBreakdown = expenseGroups
            .Select(group => new ExpenseBreakdownResponse(
                group.Category,
                group.Amount,
                totalExpenses > 0
                    ? Math.Round(group.Amount / totalExpenses * 100, 2)
                    : 0
            ))
            .ToList();

        var recentTransactions = await _context.Transactions
            .AsNoTracking()
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.TransactionDate)
            .ThenByDescending(t => t.CreatedAtUtc)
            .Take(5)
            .Select(t => new RecentTransactionResponse(
                t.Id,
                t.Category.Name,
                t.Category.Type,
                t.Amount,
                t.Description,
                t.TransactionDate
            ))
            .ToListAsync(cancellationToken);

        return Ok(new DashboardResponse(
            selectedMonth,
            selectedYear,
            totalIncome,
            totalExpenses,
            balance,
            savingsRate,
            monthlyTrends,
            expenseBreakdown,
            recentTransactions
        ));
    }
}

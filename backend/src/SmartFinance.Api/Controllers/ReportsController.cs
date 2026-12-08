using System.Globalization;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartFinance.Core.DTOs.Reports;
using SmartFinance.Core.Enums;
using SmartFinance.Core.Persistence;

namespace SmartFinance.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public sealed class ReportsController : ControllerBase
{
    private readonly FinanceDbContext _context;

    public ReportsController(FinanceDbContext context)
    {
        _context = context;
    }

    private bool TryGetUserId(out Guid userId)
    {
        return Guid.TryParse(
            User.FindFirstValue(ClaimTypes.NameIdentifier),
            out userId);
    }

    private IQueryable<SmartFinance.Core.Entities.FinanceTransaction>
        GetFilteredTransactions(Guid userId, DateTime startDate, DateTime endDate)
    {
        return _context.Transactions
            .AsNoTracking()
            .Where(t =>
                t.UserId == userId &&
                t.TransactionDate >= startDate &&
                t.TransactionDate < endDate);
    }

    [HttpGet]
    public async Task<ActionResult<ReportResponse>> GetReport(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var start = (startDate ?? new DateTime(DateTime.UtcNow.Year,
            DateTime.UtcNow.Month, 1)).Date;

        var endInclusive = (endDate ?? DateTime.UtcNow).Date;

        if (start > endInclusive)
            return BadRequest("Start date cannot be after end date.");

        if ((endInclusive - start).TotalDays > 3660)
            return BadRequest("Report date range cannot exceed 10 years.");

        var endExclusive = endInclusive.AddDays(1);

        var transactions = await GetFilteredTransactions(
                userId, start, endExclusive)
            .Select(t => new
            {
                t.Amount,
                CategoryName = t.Category.Name,
                CategoryType = t.Category.Type
            })
            .ToListAsync(cancellationToken);

        var income = transactions
            .Where(t => t.CategoryType == TransactionType.Income)
            .Sum(t => t.Amount);

        var expenses = transactions
            .Where(t => t.CategoryType == TransactionType.Expense)
            .Sum(t => t.Amount);

        var breakdown = transactions
            .Where(t => t.CategoryType == TransactionType.Expense)
            .GroupBy(t => t.CategoryName)
            .Select(group => new ReportCategoryResponse(
                group.Key,
                group.Sum(t => t.Amount),
                group.Count()))
            .OrderByDescending(item => item.Amount)
            .ToList();

        return Ok(new ReportResponse(
            start,
            endInclusive,
            income,
            expenses,
            income - expenses,
            transactions.Count,
            breakdown
        ));
    }

    [HttpGet("export")]
    public async Task<IActionResult> ExportCsv(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        [FromQuery] TransactionType? type,
        CancellationToken cancellationToken)
    {
        if (!TryGetUserId(out var userId))
            return Unauthorized();

        var start = (startDate ?? new DateTime(DateTime.UtcNow.Year,
            DateTime.UtcNow.Month, 1)).Date;

        var endInclusive = (endDate ?? DateTime.UtcNow).Date;

        if (start > endInclusive)
            return BadRequest("Start date cannot be after end date.");

        if ((endInclusive - start).TotalDays > 3660)
            return BadRequest("Export date range cannot exceed 10 years.");

        if (type.HasValue && !Enum.IsDefined(type.Value))
            return BadRequest("Invalid transaction type.");

        var transactionsQuery = GetFilteredTransactions(
            userId, start, endInclusive.AddDays(1));

        if (type.HasValue)
        {
            transactionsQuery = transactionsQuery
                .Where(t => t.Category.Type == type.Value);
        }

        var transactions = await transactionsQuery
            .OrderByDescending(t => t.TransactionDate)
            .Select(t => new
            {
                t.TransactionDate,
                t.Description,
                t.Amount,
                CategoryName = t.Category.Name,
                CategoryType = t.Category.Type
            })
            .ToListAsync(cancellationToken);

        var csv = new StringBuilder();
        csv.AppendLine("Date,Description,Category,Type,Amount");

        foreach (var transaction in transactions)
        {
            csv.Append(CsvField(transaction.TransactionDate.ToString(
                "yyyy-MM-dd", CultureInfo.InvariantCulture))).Append(',');

            csv.Append(CsvField(transaction.Description)).Append(',');
            csv.Append(CsvField(transaction.CategoryName)).Append(',');
            csv.Append(CsvField(transaction.CategoryType.ToString())).Append(',');
            csv.Append(transaction.Amount.ToString(
                "0.00", CultureInfo.InvariantCulture));
            csv.AppendLine();
        }

        var bytes = new UTF8Encoding(true).GetBytes(csv.ToString());
        var filename = $"finance-report-{start:yyyyMMdd}-{endInclusive:yyyyMMdd}.csv";

        return File(bytes, "text/csv; charset=utf-8", filename);
    }

    private static string CsvField(string? value)
    {
        value ??= string.Empty;

        return "\"" + value.Replace("\"", "\"\"") + "\"";
    }
}

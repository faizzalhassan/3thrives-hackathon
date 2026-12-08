using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartFinance.Api.DTOs.Budgets;
using SmartFinance.Core.Entities;
using SmartFinance.Core.Enums;
using SmartFinance.Core.Persistence;

namespace SmartFinance.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public sealed class BudgetsController : ControllerBase
{
    private readonly FinanceDbContext _db;
    public BudgetsController(FinanceDbContext db) => _db = db;

    private Guid UserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private async Task<List<BudgetResponse>> GetResponses(Guid userId, CancellationToken ct)
    {
        var budgets = await _db.Budgets.AsNoTracking()
            .Include(x => x.Category)
            .Where(x => x.UserId == userId)
            .OrderByDescending(x => x.Year).ThenByDescending(x => x.Month)
            .ToListAsync(ct);

        var results = new List<BudgetResponse>();

        foreach (var budget in budgets)
        {
            var query = _db.Transactions.Where(t =>
                t.UserId == userId &&
                t.Category.Type == TransactionType.Expense &&
                t.TransactionDate.Month == budget.Month &&
                t.TransactionDate.Year == budget.Year);

            if (budget.CategoryId.HasValue)
                query = query.Where(t => t.CategoryId == budget.CategoryId.Value);

            var spent = await query.SumAsync(t => (decimal?)t.Amount, ct) ?? 0m;

            results.Add(new BudgetResponse(
                budget.Id, budget.CategoryId,
                budget.Category?.Name ?? "Overall",
                budget.Amount, spent, budget.Amount - spent,
                budget.Month, budget.Year));
        }

        return results;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct) =>
        Ok(await GetResponses(UserId, ct));

    [HttpPost]
    public async Task<IActionResult> Create(BudgetRequest request, CancellationToken ct)
    {
        var userId = UserId;

        if (request.CategoryId.HasValue)
        {
            var valid = await _db.Categories.AnyAsync(x =>
                x.Id == request.CategoryId &&
                (x.IsDefault || x.UserId == userId) &&
                x.Type == TransactionType.Expense, ct);

            if (!valid)
                return BadRequest(new { message = "Invalid expense category." });
        }

        var exists = await _db.Budgets.AnyAsync(x =>
            x.UserId == userId && x.CategoryId == request.CategoryId &&
            x.Month == request.Month && x.Year == request.Year, ct);

        if (exists)
            return Conflict(new { message = "A budget already exists for this category and month." });

        var budget = new Budget
        {
            UserId = userId,
            CategoryId = request.CategoryId,
            Amount = request.Amount,
            Month = request.Month,
            Year = request.Year
        };

        _db.Budgets.Add(budget);
        await _db.SaveChangesAsync(ct);

        var response = (await GetResponses(userId, ct)).First(x => x.Id == budget.Id);
        return CreatedAtAction(nameof(GetAll), response);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, BudgetRequest request, CancellationToken ct)
    {
        var userId = UserId;

        var budget = await _db.Budgets.FirstOrDefaultAsync(
            x => x.Id == id && x.UserId == userId, ct);

        if (budget is null)
            return NotFound();

        if (request.CategoryId.HasValue)
        {
            var valid = await _db.Categories.AnyAsync(x =>
                x.Id == request.CategoryId &&
                (x.IsDefault || x.UserId == userId) &&
                x.Type == TransactionType.Expense, ct);

            if (!valid)
                return BadRequest(new { message = "Invalid expense category." });
        }

        var duplicate = await _db.Budgets.AnyAsync(x =>
            x.Id != id && x.UserId == userId &&
            x.CategoryId == request.CategoryId &&
            x.Month == request.Month && x.Year == request.Year, ct);

        if (duplicate)
            return Conflict(new { message = "A budget already exists for this category and month." });

        budget.CategoryId = request.CategoryId;
        budget.Amount = request.Amount;
        budget.Month = request.Month;
        budget.Year = request.Year;

        await _db.SaveChangesAsync(ct);

        return Ok((await GetResponses(userId, ct)).First(x => x.Id == id));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var budget = await _db.Budgets.FirstOrDefaultAsync(
            x => x.Id == id && x.UserId == UserId, ct);

        if (budget is null)
            return NotFound();

        _db.Budgets.Remove(budget);
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }
}

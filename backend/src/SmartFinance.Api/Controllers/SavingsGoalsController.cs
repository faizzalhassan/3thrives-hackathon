using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartFinance.Api.DTOs.Savings;
using SmartFinance.Core.Entities;
using SmartFinance.Core.Persistence;

namespace SmartFinance.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public sealed class SavingsGoalsController : ControllerBase
{
    private readonly FinanceDbContext _db;
    public SavingsGoalsController(FinanceDbContext db) => _db = db;

    private Guid UserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private static SavingsGoalResponse ToResponse(SavingsGoal x)
    {
        var progress = x.TargetAmount > 0
            ? Math.Round(x.CurrentAmount / x.TargetAmount * 100m, 2)
            : 0m;

        return new SavingsGoalResponse(
            x.Id, x.Name, x.TargetAmount, x.CurrentAmount,
            x.TargetAmount - x.CurrentAmount, progress,
            x.TargetDate, x.IsCompleted);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var goals = await _db.SavingsGoals.AsNoTracking()
            .Where(x => x.UserId == UserId)
            .OrderByDescending(x => x.CreatedAtUtc)
            .ToListAsync(ct);

        return Ok(goals.Select(ToResponse));
    }

    [HttpPost]
    public async Task<IActionResult> Create(SavingsGoalRequest request, CancellationToken ct)
    {
        if (request.CurrentAmount > request.TargetAmount)
            return BadRequest(new { message = "Current amount cannot exceed target amount." });

        var goal = new SavingsGoal
        {
            UserId = UserId,
            Name = request.Name.Trim(),
            TargetAmount = request.TargetAmount,
            CurrentAmount = request.CurrentAmount,
            TargetDate = request.TargetDate?.Date,
            IsCompleted = request.CurrentAmount >= request.TargetAmount
        };

        _db.SavingsGoals.Add(goal);
        await _db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetAll), ToResponse(goal));
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, SavingsGoalRequest request, CancellationToken ct)
    {
        if (request.CurrentAmount > request.TargetAmount)
            return BadRequest(new { message = "Current amount cannot exceed target amount." });

        var goal = await _db.SavingsGoals.FirstOrDefaultAsync(
            x => x.Id == id && x.UserId == UserId, ct);

        if (goal is null)
            return NotFound();

        goal.Name = request.Name.Trim();
        goal.TargetAmount = request.TargetAmount;
        goal.CurrentAmount = request.CurrentAmount;
        goal.TargetDate = request.TargetDate?.Date;
        goal.IsCompleted = request.CurrentAmount >= request.TargetAmount;
        goal.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return Ok(ToResponse(goal));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var goal = await _db.SavingsGoals.FirstOrDefaultAsync(
            x => x.Id == id && x.UserId == UserId, ct);

        if (goal is null)
            return NotFound();

        _db.SavingsGoals.Remove(goal);
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }
}

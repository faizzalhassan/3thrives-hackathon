using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartFinance.Core.DTOs.Admin;
using SmartFinance.Core.Persistence;

namespace SmartFinance.Api.Controllers;

[ApiController]
[Route("api/admin")]
[Authorize(Roles = "Admin")]
public sealed class AdminController : ControllerBase
{
    private readonly FinanceDbContext _context;

    public AdminController(FinanceDbContext context)
    {
        _context = context;
    }

    [HttpGet("dashboard")]
    public async Task<ActionResult<AdminDashboardResponse>> GetDashboard(
        CancellationToken cancellationToken)
    {
        var totalUsers = await _context.Users.CountAsync(cancellationToken);
        var activeUsers = await _context.Users
            .CountAsync(u => u.IsActive, cancellationToken);

        var transactionStats = await _context.Transactions
            .GroupBy(_ => 1)
            .Select(group => new
            {
                Count = group.Count(),
                Volume = group.Sum(t => (decimal?)t.Amount) ?? 0
            })
            .FirstOrDefaultAsync(cancellationToken);

        return Ok(new AdminDashboardResponse(
            totalUsers,
            activeUsers,
            totalUsers - activeUsers,
            transactionStats?.Count ?? 0,
            transactionStats?.Volume ?? 0
        ));
    }

    [HttpGet("users")]
    public async Task<ActionResult<IReadOnlyList<AdminUserResponse>>> GetUsers(
        [FromQuery] string? search,
        [FromQuery] bool? isActive,
        CancellationToken cancellationToken)
    {
        var query = _context.Users.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();

            query = query.Where(u =>
                u.FullName.Contains(term) ||
                u.Email.Contains(term));
        }

        if (isActive.HasValue)
            query = query.Where(u => u.IsActive == isActive.Value);

        var users = await query
            .OrderByDescending(u => u.CreatedAtUtc)
            .Select(u => new AdminUserResponse(
                u.Id,
                u.FullName,
                u.Email,
                u.Role,
                u.IsActive,
                u.CreatedAtUtc,
                _context.Transactions.Count(t => t.UserId == u.Id)
            ))
            .ToListAsync(cancellationToken);

        return Ok(users);
    }

    [HttpPatch("users/{id:guid}/status")]
    public async Task<IActionResult> UpdateUserStatus(
        Guid id,
        [FromQuery] bool isActive,
        CancellationToken cancellationToken)
    {
        var currentUserId = User.FindFirst(
            System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

        if (Guid.TryParse(currentUserId, out var adminId) && adminId == id)
            return BadRequest("You cannot deactivate your own admin account.");

        var user = await _context.Users
            .FirstOrDefaultAsync(u => u.Id == id, cancellationToken);

        if (user is null)
            return NotFound("User not found.");

        user.IsActive = isActive;
        user.UpdatedAtUtc = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return NoContent();
    }
}

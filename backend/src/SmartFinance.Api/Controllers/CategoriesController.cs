using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartFinance.Api.DTOs.Categories;
using SmartFinance.Core.Entities;
using SmartFinance.Core.Persistence;

namespace SmartFinance.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public sealed class CategoriesController : ControllerBase
{
    private readonly FinanceDbContext _db;

    public CategoriesController(FinanceDbContext db) => _db = db;

    private Guid CurrentUserId =>
        Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<ActionResult<IEnumerable<CategoryResponse>>> GetAll(
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId;

        var categories = await _db.Categories
            .AsNoTracking()
            .Where(x => x.IsDefault || x.UserId == userId)
            .OrderBy(x => x.Type)
            .ThenBy(x => x.Name)
            .Select(x => new CategoryResponse(x.Id, x.Name, x.Type, x.IsDefault))
            .ToListAsync(cancellationToken);

        return Ok(categories);
    }

    [HttpPost]
    public async Task<ActionResult<CategoryResponse>> Create(
        CreateCategoryRequest request,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId;
        var name = request.Name.Trim();

        if (!Enum.IsDefined(request.Type))
            return BadRequest(new { message = "Invalid transaction type." });

        var exists = await _db.Categories.AnyAsync(
            x => x.Type == request.Type &&
                 x.Name.ToUpper() == name.ToUpper() &&
                 (x.IsDefault || x.UserId == userId),
            cancellationToken);

        if (exists)
            return Conflict(new { message = "This category already exists." });

        var category = new Category
        {
            Name = name,
            Type = request.Type,
            UserId = userId,
            IsDefault = false
        };

        _db.Categories.Add(category);
        await _db.SaveChangesAsync(cancellationToken);

        var response = new CategoryResponse(
            category.Id, category.Name, category.Type, category.IsDefault);

        return CreatedAtAction(nameof(GetAll), response);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId;

        var category = await _db.Categories.FirstOrDefaultAsync(
            x => x.Id == id && x.UserId == userId && !x.IsDefault,
            cancellationToken);

        if (category is null)
            return NotFound(new { message = "Custom category not found." });

        bool inUse = await _db.Transactions.AnyAsync(
            x => x.CategoryId == id && x.UserId == userId,
            cancellationToken);

        if (inUse)
            return Conflict(new { message = "This category is used by transactions and cannot be deleted." });

        _db.Categories.Remove(category);
        await _db.SaveChangesAsync(cancellationToken);

        return NoContent();
    }
}

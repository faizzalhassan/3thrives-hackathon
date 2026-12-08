using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartFinance.Api.DTOs.Transactions;
using SmartFinance.Core.Entities;
using SmartFinance.Core.Enums;
using SmartFinance.Core.Persistence;

namespace SmartFinance.Api.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public sealed class TransactionsController : ControllerBase
{
    private readonly FinanceDbContext _db;

    public TransactionsController(FinanceDbContext db) => _db = db;

    private Guid CurrentUserId =>
        Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private IQueryable<FinanceTransaction> UserTransactions(Guid userId) =>
        _db.Transactions
            .Where(x => x.UserId == userId)
            .Include(x => x.Category);

    private static TransactionResponse ToResponse(FinanceTransaction x) =>
        new(x.Id, x.CategoryId, x.Category.Name, x.Category.Type,
            x.Amount, x.Description, x.TransactionDate, x.CreatedAtUtc);

    private async Task<Category?> FindAvailableCategory(
        Guid categoryId,
        Guid userId,
        CancellationToken cancellationToken)
    {
        return await _db.Categories.FirstOrDefaultAsync(
            x => x.Id == categoryId &&
                 (x.IsDefault || x.UserId == userId),
            cancellationToken);
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<TransactionResponse>>> GetAll(
        CancellationToken cancellationToken)
    {
        var transactions = await UserTransactions(CurrentUserId)
            .AsNoTracking()
            .OrderByDescending(x => x.TransactionDate)
            .Select(x => new TransactionResponse(
                x.Id, x.CategoryId, x.Category.Name, x.Category.Type,
                x.Amount, x.Description, x.TransactionDate, x.CreatedAtUtc))
            .ToListAsync(cancellationToken);

        return Ok(transactions);
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<TransactionResponse>> GetById(
        Guid id,
        CancellationToken cancellationToken)
    {
        var transaction = await UserTransactions(CurrentUserId)
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

        return transaction is null
            ? NotFound()
            : Ok(ToResponse(transaction));
    }

    [HttpPost]
    public async Task<ActionResult<TransactionResponse>> Create(
        TransactionRequest request,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId;

        if (request.TransactionDate == default)
            return BadRequest(new { message = "Transaction date is required." });

        var category = await FindAvailableCategory(
            request.CategoryId, userId, cancellationToken);

        if (category is null)
            return BadRequest(new { message = "Invalid category." });

        var transaction = new FinanceTransaction
        {
            UserId = userId,
            CategoryId = category.Id,
            Amount = request.Amount,
            Description = request.Description.Trim(),
            TransactionDate = request.TransactionDate
        };

        _db.Transactions.Add(transaction);
        await _db.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(
            nameof(GetById),
            new { id = transaction.Id },
            new TransactionResponse(
                transaction.Id, category.Id, category.Name, category.Type,
                transaction.Amount, transaction.Description,
                transaction.TransactionDate, transaction.CreatedAtUtc));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<TransactionResponse>> Update(
        Guid id,
        TransactionRequest request,
        CancellationToken cancellationToken)
    {
        var userId = CurrentUserId;

        var transaction = await _db.Transactions.FirstOrDefaultAsync(
            x => x.Id == id && x.UserId == userId,
            cancellationToken);

        if (transaction is null)
            return NotFound();

        if (request.TransactionDate == default)
            return BadRequest(new { message = "Transaction date is required." });

        var category = await FindAvailableCategory(
            request.CategoryId, userId, cancellationToken);

        if (category is null)
            return BadRequest(new { message = "Invalid category." });

        transaction.CategoryId = category.Id;
        transaction.Amount = request.Amount;
        transaction.Description = request.Description.Trim();
        transaction.TransactionDate = request.TransactionDate;
        transaction.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync(cancellationToken);

        return Ok(new TransactionResponse(
            transaction.Id, category.Id, category.Name, category.Type,
            transaction.Amount, transaction.Description,
            transaction.TransactionDate, transaction.CreatedAtUtc));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(
        Guid id,
        CancellationToken cancellationToken)
    {
        var transaction = await _db.Transactions.FirstOrDefaultAsync(
            x => x.Id == id && x.UserId == CurrentUserId,
            cancellationToken);

        if (transaction is null)
            return NotFound();

        _db.Transactions.Remove(transaction);
        await _db.SaveChangesAsync(cancellationToken);

        return NoContent();
    }
}

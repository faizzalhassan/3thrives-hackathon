using System.ComponentModel.DataAnnotations;
using SmartFinance.Core.Enums;

namespace SmartFinance.Api.DTOs.Categories;

public sealed class CreateCategoryRequest
{
    [Required]
    [StringLength(60, MinimumLength = 2)]
    public string Name { get; init; } = string.Empty;

    [EnumDataType(typeof(TransactionType))]
    public TransactionType Type { get; init; }
}

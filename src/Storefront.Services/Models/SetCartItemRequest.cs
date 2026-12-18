using System.ComponentModel.DataAnnotations;

namespace Storefront.Services.Models;

public class SetCartItemRequest
{
    [Range(0, 10)]
    public int Quantity { get; init; }
}
